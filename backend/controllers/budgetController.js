const db = require('../config/db');

// Get monthly budget goal
exports.getBudget = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query('SELECT monthly_budget FROM budget_goals WHERE user_id = $1', [userId]);
    
    if (result.rows.length === 0) {
      // Default monthly budget is 0 (not set)
      return res.json({ monthly_budget: 0 });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Bütçe getirme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Set or update monthly budget goal
exports.setBudget = async (req, res) => {
  const userId = req.user.id;
  const { monthly_budget } = req.body;

  if (monthly_budget === undefined) {
    return res.status(400).json({ message: 'Bütçe limiti belirtilmelidir.' });
  }

  const parsedBudget = parseFloat(monthly_budget);
  if (isNaN(parsedBudget) || parsedBudget < 0) {
    return res.status(400).json({ message: 'Bütçe limiti sıfır veya sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  try {
    // Upsert budget goal
    const result = await db.query(
      `INSERT INTO budget_goals (user_id, monthly_budget) 
       VALUES ($1, $2) 
       ON CONFLICT (user_id) 
       DO UPDATE SET monthly_budget = EXCLUDED.monthly_budget, created_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, parsedBudget]
    );

    res.json({
      message: 'Aylık bütçe hedefi başarıyla güncellendi.',
      budget: result.rows[0]
    });
  } catch (err) {
    console.error('Bütçe ayarlama hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};
