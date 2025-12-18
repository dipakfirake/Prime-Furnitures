import { execute } from '../db/index.js';

export const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    // Insert contact entry
    const result = await execute(
      'INSERT INTO Contacts (name, email, subject, message, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [name, email, subject || null, message]
    );

    const insertedId = result.insertId;
    res.status(201).json({
      success: true,
      message: 'Contact form submitted successfully',
      data: { id: insertedId, name, email, subject, message }
    });
  } catch (error) {
    console.error('Error in contact submission:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};