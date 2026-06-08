const db = require('../config/db');

// Get all saving goals
exports.getSavings = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query('SELECT * FROM saving_goals WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    res.json(result.rows);
  } catch (err) {
    console.error('Tasarruf hedeflerini getirme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Create a new saving goal
exports.createSavingGoal = async (req, res) => {
  const userId = req.user.id;
  const { goal_name, target_amount, current_amount } = req.body;

  if (!goal_name || !target_amount) {
    return res.status(400).json({ message: 'Lütfen Hedef Adı ve Hedef Tutar alanlarını doldurun.' });
  }

  const parsedTarget = parseFloat(target_amount);
  if (isNaN(parsedTarget) || parsedTarget <= 0) {
    return res.status(400).json({ message: 'Hedef tutar sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  const parsedCurrent = current_amount !== undefined ? parseFloat(current_amount) : 0.00;
  if (isNaN(parsedCurrent) || parsedCurrent < 0) {
    return res.status(400).json({ message: 'Biriken tutar sıfır veya sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO saving_goals (user_id, goal_name, target_amount, current_amount) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, goal_name.trim(), parsedTarget, parsedCurrent]
    );

    res.status(201).json({
      message: 'Tasarruf hedefi başarıyla oluşturuldu.',
      savingGoal: result.rows[0]
    });
  } catch (err) {
    console.error('Tasarruf hedefi ekleme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Update an existing saving goal
exports.updateSavingGoal = async (req, res) => {
  const userId = req.user.id;
  const goalId = req.params.id;
  const { goal_name, target_amount, current_amount } = req.body;

  if (!goal_name || target_amount === undefined || current_amount === undefined) {
    return res.status(400).json({ message: 'Lütfen tüm alanları doldurun.' });
  }

  const parsedTarget = parseFloat(target_amount);
  if (isNaN(parsedTarget) || parsedTarget <= 0) {
    return res.status(400).json({ message: 'Hedef tutar sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  const parsedCurrent = parseFloat(current_amount);
  if (isNaN(parsedCurrent) || parsedCurrent < 0) {
    return res.status(400).json({ message: 'Biriken tutar sıfır veya sıfırdan büyük geçerli bir sayı olmalıdır.' });
  }

  try {
    // Verify ownership
    const checkResult = await db.query('SELECT * FROM saving_goals WHERE id = $1 AND user_id = $2', [goalId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tasarruf hedefi bulunamadı veya düzenleme yetkiniz yok.' });
    }

    // Update
    const result = await db.query(
      'UPDATE saving_goals SET goal_name = $1, target_amount = $2, current_amount = $3 WHERE id = $4 AND user_id = $5 RETURNING *',
      [goal_name.trim(), parsedTarget, parsedCurrent, goalId, userId]
    );

    res.json({
      message: 'Tasarruf hedefi başarıyla güncellendi.',
      savingGoal: result.rows[0]
    });
  } catch (err) {
    console.error('Tasarruf hedefi güncelleme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

// Delete a saving goal
exports.deleteSavingGoal = async (req, res) => {
  const userId = req.user.id;
  const goalId = req.params.id;

  try {
    // Verify ownership
    const checkResult = await db.query('SELECT * FROM saving_goals WHERE id = $1 AND user_id = $2', [goalId, userId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Tasarruf hedefi bulunamadı veya silme yetkiniz yok.' });
    }

    // Delete
    await db.query('DELETE FROM saving_goals WHERE id = $1 AND user_id = $2', [goalId, userId]);

    res.json({ message: 'Tasarruf hedefi başarıyla silindi.' });
  } catch (err) {
    console.error('Tasarruf hedefi silme hatası:', err.message);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};
