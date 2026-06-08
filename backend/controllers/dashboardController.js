const db = require('../config/db');

// Get financial summary for cards and recent transactions
exports.getSummary = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Total income, total expenses
    const totalsPromise = db.query(
      `SELECT 
         COALESCE(SUM(CASE WHEN type = 'gelir' THEN amount ELSE 0 END), 0) as total_income,
         COALESCE(SUM(CASE WHEN type = 'gider' THEN amount ELSE 0 END), 0) as total_expense
       FROM transactions 
       WHERE user_id = $1`,
      [userId]
    );

    // 2. Current month expenses (for budget comparison)
    const currentMonthExpensesPromise = db.query(
      `SELECT COALESCE(SUM(amount), 0) as current_month_expense 
       FROM transactions 
       WHERE user_id = $1 
         AND type = 'gider' 
         AND transaction_date >= date_trunc('month', CURRENT_DATE)`,
      [userId]
    );

    // 3. User's monthly budget goal
    const budgetPromise = db.query(
      'SELECT monthly_budget FROM budget_goals WHERE user_id = $1',
      [userId]
    );

    // 4. Recent transactions (last 5)
    const recentTransactionsPromise = db.query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY transaction_date DESC, id DESC 
       LIMIT 5`,
      [userId]
    );

    // Execute all in parallel
    const [totalsResult, currentMonthExpensesResult, budgetResult, recentResult] = await Promise.all([
      totalsPromise,
      currentMonthExpensesPromise,
      budgetPromise,
      recentTransactionsPromise
    ]);

    const totalIncome = parseFloat(totalsResult.rows[0].total_income);
    const totalExpense = parseFloat(totalsResult.rows[0].total_expense);
    const balance = totalIncome - totalExpense;

    const currentMonthExpense = parseFloat(currentMonthExpensesResult.rows[0].current_month_expense);
    const monthlyBudget = budgetResult.rows.length > 0 ? parseFloat(budgetResult.rows[0].monthly_budget) : 0;

    res.json({
      total_income: totalIncome,
      total_expense: totalExpense,
      balance: balance,
      current_month_expense: currentMonthExpense,
      monthly_budget: monthlyBudget,
      recent_transactions: recentResult.rows
    });
  } catch (err) {
    console.error('Özet getirme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Get charts data: Expense by category (Pie) & Monthly comparison (Bar)
exports.getCharts = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Gider Dağılımı (Pie Chart) - Grouped by category, all time or current month? Let's query both and let front-end choose or just return current month and fallback to all-time
    const expenseByCategoryPromise = db.query(
      `SELECT category, SUM(amount)::numeric as value
       FROM transactions
       WHERE user_id = $1 AND type = 'gider'
       GROUP BY category
       ORDER BY value DESC`,
      [userId]
    );

    // 2. Aylık Gelir/Gider Karşılaştırması (Bar Chart) - Last 6 months
    const monthlyComparisonPromise = db.query(
      `SELECT 
         TO_CHAR(transaction_date, 'YYYY-MM') as month,
         SUM(CASE WHEN type = 'gelir' THEN amount ELSE 0 END)::numeric as gelir,
         SUM(CASE WHEN type = 'gider' THEN amount ELSE 0 END)::numeric as gider
       FROM transactions
       WHERE user_id = $1 AND transaction_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month ASC`,
      [userId]
    );

    const [categoryResult, monthlyResult] = await Promise.all([
      expenseByCategoryPromise,
      monthlyComparisonPromise
    ]);

    // Format monthly display name (e.g. "2026-06" to "Haziran 2026")
    const monthsTurkish = {
      '01': 'Ocak', '02': 'Şubat', '03': 'Mart', '04': 'Nisan', '05': 'Mayıs', '06': 'Haziran',
      '07': 'Temmuz', '08': 'Ağustos', '09': 'Eylül', '10': 'Ekim', '11': 'Kasım', '12': 'Aralık'
    };

    const formattedMonthly = monthlyResult.rows.map(row => {
      const [year, monthNum] = row.month.split('-');
      const monthName = monthsTurkish[monthNum] || monthNum;
      return {
        name: `${monthName} ${year}`,
        gelir: parseFloat(row.gelir),
        gider: parseFloat(row.gider)
      };
    });

    const formattedCategories = categoryResult.rows.map(row => ({
      name: row.category,
      value: parseFloat(row.value)
    }));

    res.json({
      expense_by_category: formattedCategories,
      monthly_comparison: formattedMonthly
    });
  } catch (err) {
    console.error('Grafik verileri yükleme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Calculate automated warning alerts
exports.getAlerts = async (req, res) => {
  const userId = req.user.id;

  try {
    const alerts = [];

    // Query 1: Overall totals (To check if total expense > total income)
    const totalsPromise = db.query(
      `SELECT 
         COALESCE(SUM(CASE WHEN type = 'gelir' THEN amount ELSE 0 END), 0) as total_income,
         COALESCE(SUM(CASE WHEN type = 'gider' THEN amount ELSE 0 END), 0) as total_expense
       FROM transactions 
       WHERE user_id = $1`,
      [userId]
    );

    // Query 2: Budget vs current month expenses
    const budgetPromise = db.query(
      `SELECT 
         bg.monthly_budget,
         (SELECT COALESCE(SUM(amount), 0) 
          FROM transactions 
          WHERE user_id = $1 
            AND type = 'gider' 
            AND transaction_date >= date_trunc('month', CURRENT_DATE)) as month_expense
       FROM budget_goals bg
       WHERE bg.user_id = $1`,
      [userId]
    );

    // Query 3: Top category in the last 30 days
    const topCategoryPromise = db.query(
      `SELECT category, SUM(amount) as total_amount
       FROM transactions
       WHERE user_id = $1 AND type = 'gider' AND transaction_date >= CURRENT_DATE - INTERVAL '30 days'
       GROUP BY category
       ORDER BY total_amount DESC
       LIMIT 1`,
      [userId]
    );

    const [totalsResult, budgetResult, topCategoryResult] = await Promise.all([
      totalsPromise,
      budgetPromise,
      topCategoryPromise
    ]);

    // Rule 1: Check if total expenses exceed total income
    const totalIncome = parseFloat(totalsResult.rows[0].total_income);
    const totalExpense = parseFloat(totalsResult.rows[0].total_expense);
    if (totalExpense > totalIncome && totalIncome > 0) {
      alerts.push({
        type: 'danger',
        message: `Dikkat: Toplam giderleriniz (${totalExpense.toLocaleString('tr-TR')} TL), toplam gelirlerinizi (${totalIncome.toLocaleString('tr-TR')} TL) aşmıştır!`
      });
    }

    // Rule 2: Check if current month expenses exceed 80% of monthly budget goal
    if (budgetResult.rows.length > 0) {
      const budget = parseFloat(budgetResult.rows[0].monthly_budget);
      const monthExpense = parseFloat(budgetResult.rows[0].month_expense);

      if (budget > 0) {
        const usageRatio = monthExpense / budget;
        if (usageRatio >= 1.0) {
          alerts.push({
            type: 'danger',
            message: `Aylık bütçe limitinizi aştınız! (Bütçe: ${budget.toLocaleString('tr-TR')} TL, Harcanan: ${monthExpense.toLocaleString('tr-TR')} TL)`
          });
        } else if (usageRatio >= 0.8) {
          alerts.push({
            type: 'warning',
            message: `Aylık bütçe limitinizin %80'inden fazlasını kullandınız! (Kullanım Oranı: %${Math.round(usageRatio * 100)})`
          });
        }
      }
    }

    // Rule 3: Top spending category in the last 30 days
    if (topCategoryResult.rows.length > 0) {
      const topCat = topCategoryResult.rows[0];
      alerts.push({
        type: 'info',
        message: `Bu ay en fazla harcama "${topCat.category}" kategorisinde yapılmıştır. (${parseFloat(topCat.total_amount).toLocaleString('tr-TR')} TL)`
      });
    } else {
      alerts.push({
        type: 'info',
        message: `Son 30 günde kaydedilmiş herhangi bir harcama bulunmamaktadır.`
      });
    }

    res.json(alerts);
  } catch (err) {
    console.error('Uyarıları hesaplama hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};
