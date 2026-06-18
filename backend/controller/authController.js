    
const db=require('../config/db');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');

exports.register = async (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
        return res.status(400).json({ message: 'all fields are required' });
    }

    try {
        const [[existing]] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) return res.status(409).json({ message: 'email already exists' });

        const hashpassword = await bcrypt.hash(password, 10);

        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();
            const [ins] = await conn.query(
                'INSERT INTO users (email,password,role,is_active,created_at) VALUES (?, ?, ?, ?, NOW())',
                [email, hashpassword, role, 1]
            );
            const userId = ins.insertId;
            await conn.query('INSERT INTO user_profile (user_id) VALUES (?)', [userId]);
            await conn.commit();
            res.status(201).json({ message: 'successfully' });
        } catch (e) {
            await conn.rollback();
            console.error('register transaction error', e);
            res.status(500).json({ message: 'register failed' });
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error('register error', err);
        res.status(500).json({ message: 'server error' });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'fill all data' });

    try {
        const [[user]] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });
        if (user.is_active === 0) return res.status(403).json({ message: 'your account is not activated' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'invalid email or password' });

        const token = jwt.sign(
            { email: user.email, role: user.role, id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.status(200).json({ message: 'login success', token, role: user.role, id: user.id });
    } catch (err) {
        console.error('login error', err);
        res.status(500).json({ message: 'server error' });
    }
};