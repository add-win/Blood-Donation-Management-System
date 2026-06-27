require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
});

app.get("/getData", async (req, res) => {
    try {
        const [result] = await db.query("SELECT * FROM donors WHERE DATEDIFF(CURDATE(), last_donation) > 90");
        res.json(result);
    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post("/check-user", async (req, res) => {
    const { userId } = req.body;
    try {
        const [result] = await db.query("SELECT *, DATEDIFF(CURDATE(), last_donation) AS days_since_last FROM donors WHERE id = ?", [userId]);

        if (result.length > 0) {
            const user = result[0];
            const eligible = user.days_since_last > 90;
            res.json({ exists: true, eligible, message: eligible ? "User is eligible to donate." : "User is ineligible to donate now.", user });
        } else {
            res.json({ exists: false, message: "User not found." });
        }
    } catch (error) {
        console.error("Error checking user:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post("/update-user", async (req, res) => {
    const { userId, location, mobile, age, height, weight, lastDonation } = req.body;

    try {
        const [result] = await db.query("UPDATE donors SET location = ?, mobile = ?, age = ?, height = ?, weight = ?, last_donation = ? WHERE id = ?",
            [location, mobile, age, height, weight, lastDonation, userId]);

        if (result.affectedRows > 0) {
            res.json({ success: true, message: "Donor details updated successfully" });
        } else {
            res.status(404).json({ error: "User not found or no changes made" });
        }
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/donateblood', async (req, res) => {
    const { d_id, name, bloodType, location, mobile, age, height, weight, donation_date, gender } = req.body;

    try {
        const [existing] = await db.query("SELECT id FROM donors WHERE id = ?", [d_id]);
        if (existing.length > 0) {
            return res.status(400).json({ message: "User ID already exists" });
        }

        const sql = "INSERT INTO donors (id, name, blood_type, location, mobile, age, height, weight, last_donation, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        await db.query(sql, [d_id, name, bloodType, location, mobile, age, height, weight, donation_date, gender]);
        res.status(200).json({ message: 'Donor details successfully registered' });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ message: 'Error saving donor' });
    }
});

app.get('/blood-count', async (req, res) => {
    try {
        const [results] = await db.query('SELECT * FROM count');
        res.json(results);
    } catch (error) {
        console.error("Error fetching blood count:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/blood-count', async (req, res) => {
    const { bloodGroup } = req.body;

    if (!bloodGroup) {
        return res.status(400).json({ error: 'Blood Group is required' });
    }

    try {
        const [results] = await db.query("SELECT num FROM count WHERE bgroup = ?", [bloodGroup]);
        res.json({ num: results.length > 0 ? results[0].num : 0 });
    } catch (error) {
        console.error("Error fetching blood count:", error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/update-blood', async (req, res) => {
    const { bgroup, num } = req.body;

    if (!bgroup || num < 0) {
        return res.status(400).json({ error: 'Invalid blood group or count' });
    }

    try {
        const [result] = await db.query("UPDATE count SET num = ? WHERE bgroup = ?", [num, bgroup]);

        if (result.affectedRows > 0) {
            res.json({ success: true, message: 'Blood count updated successfully' });
        } else {
            res.status(404).json({ error: 'Blood group not found' });
        }
    } catch (error) {
        console.error("Error updating blood count:", error);
        res.status(500).json({ error: error.message });
    }
});

function updateCountTable() {
    /*const sql3 = `
                DELETE FROM actives 
                WHERE aid IN (
                    SELECT aid FROM (
                        SELECT aid FROM actives a
                        JOIN count c ON a.ablood_type = c.bgroup
                        WHERE (SELECT COUNT(*) FROM actives WHERE ablood_type = a.ablood_type) > c.num
                        ORDER BY last_donation ASC 
                        LIMIT (SELECT COUNT(*) - num FROM actives a2 WHERE a2.ablood_type = a.ablood_type)
                    ) AS excess_rows
                );`;

    db.query(sql3, (err, result3) => {
        if (err) {
            console.error("Error deleting excess rows:", err);
            return;
        }
        console.log("Excess rows removed:", result3.affectedRows);
    });*/

    const sql1 = `INSERT INTO actives (aid, aname, ablood_type) 
                  SELECT id, name, blood_type FROM donors 
                  WHERE last_donation = CURDATE();`;
    const sql2 = `INSERT INTO count (bgroup, num)
                  SELECT ablood_type, COUNT(*) FROM actives GROUP BY ablood_type
                  ON DUPLICATE KEY UPDATE num = VALUES(num);`;

    db.query(sql1, (err, result1) => {
        if (err) {
            console.error("Error inserting into actives:", err);
            return;
        }
        console.log("Actives table updated:", result1.affectedRows);

        db.query(sql2, (err, result2) => {
            if (err) {
                console.error("Error updating counts table:", err);
                return;
            }
            console.log("Counts table updated:", result2.affectedRows);
        });
    });
}

setInterval(updateCountTable, 86400000);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});