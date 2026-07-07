const client = require('./db');

async function main() {
    try {
        // CONNECT
        await client.connect();
        console.log("Connected to PostgreSQL!");

        // CREATE TABLE
        await client.query(`
            CREATE TABLE IF NOT EXISTS students (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            age INT,
            email VARCHAR(255) UNIQUE
            );
        `);
        console.log('Table created!');

        // INSERT (Create)
        // const inserted = await client.query(
        //     `INSERT INTO students (name, age, email) VALUES ('Yash', 21, 'yash@mail.com') RETURNING *;`
        // );
        const inserted = await client.query(
            `INSERT INTO students (name, age, email) 
             VALUES ('Yash', 21, 'yash@mail.com') 
             ON CONFLICT (email) DO UPDATE 
             SET name = EXCLUDED.name, age = EXCLUDED.age 
             RETURNING *;`
        );
        console.log('Upserted:', inserted.rows[0]);
        // SELECT (Read)
        const all = await client.query('SELECT * FROM students;');
        console.table(all.rows);
        // UPDATE
        await client.query(`UPDATE students SET age = 23 WHERE name = 'Yash';`);
        const updated = await client.query(`SELECT * FROM students WHERE name = 'Yash';`);
        console.log('After update:', updated.rows[0]);
        // DELETE
        await client.query(`DELETE FROM students WHERE name = 'Yash';`);
        console.log('Deleted Yash');
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await client.end();
        console.log('Disconnected!');
    }
}

main();