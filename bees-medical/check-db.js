const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  user: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'bees_medical'
});

async function checkData() {
  await client.connect();
  
  console.log('\n=== ROLE REQUESTS (OXIRGI 5 TA) ===');
  const roleRequests = await client.query(
    `SELECT id, user_id, requested_role, status, reviewed_by, created_at 
     FROM role_requests 
     ORDER BY created_at DESC 
     LIMIT 5`
  );
  console.log(roleRequests.rows);

  console.log('\n=== OXIRGI 10 TA BILDIRISHNOMA ===');
  const notifications = await client.query(
    `SELECT n.id, n.title, n."userId", u.name as user_name, u.phone as user_phone, n."createdAt" 
     FROM notifications n
     LEFT JOIN users u ON n."userId" = u.id
     ORDER BY n."createdAt" DESC 
     LIMIT 10`
  );
  console.log(notifications.rows);

  console.log('\n=== ADMINLAR ===');
  const admins = await client.query(
    `SELECT id, name, phone, role FROM users WHERE role = 'admin'`
  );
  console.log(admins.rows);

  console.log('\n=== BINYAMINN USER ===');
  const binyaminn = await client.query(
    `SELECT id, name, phone, role FROM users WHERE name LIKE '%Binyaminn%'`
  );
  console.log(binyaminn.rows);

  console.log('\n=== BINYAMINN UCHUN BILDIRISHNOMALAR ===');
  const binyaminnNotifications = await client.query(
    `SELECT id, title, message, "createdAt" 
     FROM notifications 
     WHERE "userId" = 'c88cc013-86ae-4ca6-b0a2-046d3b0bf1b6'
     ORDER BY "createdAt" DESC 
     LIMIT 5`
  );
  console.log(binyaminnNotifications.rows);
  
  await client.end();
}

checkData().catch(console.error);
