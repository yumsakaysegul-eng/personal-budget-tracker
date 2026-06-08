const db = require('../config/db');

// Valid categories
const CATEGORIES = {
  gelir: ['Maaş', 'Burs', 'Serbest Çalışma', 'Diğer'],
  gider: ['Yemek', 'Ulaşım', 'Eğitim', 'Alışveriş', 'Fatura', 'Eğlence', 'Diğer']
};

// Get all transactions with date filtering
exports.getTransactions = async (req, res) => {
  const userId = req.user.id;
  const { filter, type, category } = req.query;

  let queryText = 'SELECT * FROM transactions WHERE user_id = $1';
  const queryParams = [userId];
  let paramIndex = 2;

  // 1. Date Filtering
  if (filter) {
    if (filter === 'week') {
      // Last 7 days
      queryText += ` AND transaction_date >= CURRENT_DATE - INTERVAL '7 days'`;
    } else if (filter === 'month') {
      // Current calendar month starting from 1st day of month
      queryText += ` AND transaction_date >= date_trunc('month', CURRENT_DATE)`;
    } else if (filter === '3months') {
      // Last 3 months
      queryText += ` AND transaction_date >= CURRENT_DATE - INTERVAL '3 months'`;
    }
  }

  // 2. Type Filtering
  if (type && ['gelir', 'gider'].includes(type)) {
    queryText += ` AND type = $${paramIndex}`;
    queryParams.push(type);
    paramIndex++;
  }

  // 3. Category Filtering
  if (category) {
    queryText += ` AND category = $${paramIndex}`;
    queryParams.push(category);
    paramIndex++;
  }

  // Sort by date descending, then id descending
  queryText += ' ORDER BY transaction_date DESC, id DESC';

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.error('İşlemleri getirme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Create a new transaction
exports.createTransaction = async (req, res) => {
  const userId = req.user.id;
  const { amount, type, category, description, transaction_date } = req.body;

  // Validation
  if (!amount || !type || !category || !transaction_date) {
    return res.status(400).json({ message: 'Lütfen tüm zorunlu alanları doldurun (Tutar, Tür, Kategori, Tarih).' });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ message: 'Tutar sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  if (!['gelir', 'gider'].includes(type)) {
    return res.status(400).json({ message: 'İşlem türü sadece "gelir" veya "gider" olabilir.' });
  }

  // Category validation
  const allowedCategories = CATEGORIES[type];
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ message: `Bu işlem türü için geçersiz kategori. İzin verilenler: ${allowedCategories.join(', ')}` });
  }

  try {
    const result = await db.query(
      'INSERT INTO transactions (user_id, amount, type, category, description, transaction_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [userId, parsedAmount, type, category, description || '', transaction_date]
    );

    res.status(201).json({
      message: 'İşlem başarıyla eklendi.',
      transaction: result.rows[0]
    });
  } catch (err) {
    console.error('İşlem ekleme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Update an existing transaction
exports.updateTransaction = async (req, res) => {
  const userId = req.user.id;
  const transactionId = req.params.id;
  const { amount, type, category, description, transaction_date } = req.body;

  if (!amount || !type || !category || !transaction_date) {
    return res.status(400).json({ message: 'Lütfen tüm zorunlu alanları doldurun.' });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ message: 'Tutar sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  if (!['gelir', 'gider'].includes(type)) {
    return res.status(400).json({ message: 'İşlem türü sadece "gelir" veya "gider" olabilir.' });
  }

  const allowedCategories = CATEGORIES[type];
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ message: `Geçersiz kategori.` });
  }

  try {
    // First verify owner
    const checkResult = await db.query('SELECT * FROM transactions WHERE id = $1 AND user_id = $2', [transactionId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'İşlem bulunamadı veya bu işleme erişim yetkiniz yok.' });
    }

    // Update
    const result = await db.query(
      'UPDATE transactions SET amount = $1, type = $2, category = $3, description = $4, transaction_date = $5 WHERE id = $6 AND user_id = $7 RETURNING *',
      [parsedAmount, type, category, description || '', transaction_date, transactionId, userId]
    );

    res.json({
      message: 'İşlem başarıyla güncellendi.',
      transaction: result.rows[0]
    });
  } catch (err) {
    console.error('İşlem güncelleme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Delete a transaction
exports.deleteTransaction = async (req, res) => {
  const userId = req.user.id;
  const transactionId = req.params.id;

  try {
    // Verify ownership
    const checkResult = await db.query('SELECT * FROM transactions WHERE id = $1 AND user_id = $2', [transactionId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'İşlem bulunamadı veya bu işlemi silme yetkiniz yok.' });
    }

    // Delete
    await db.query('DELETE FROM transactions WHERE id = $1 AND user_id = $2', [transactionId, userId]);

    res.json({ message: 'İşlem başarıyla silindi.' });
  } catch (err) {
    console.error('İşlem silme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};
