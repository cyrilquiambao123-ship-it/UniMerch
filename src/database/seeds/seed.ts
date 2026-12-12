import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import dataSource from '../data-source';
import { entities, initialProducts, demoUsers } from './mockData';

const CATEGORIES = ['SHIRT', 'JACKET', 'TOTE', 'LANYARD', 'PIN', 'KEYCHAIN', 'POSTER'];
const UNIVERSITY_ORGS = ['USG', 'LCO'];

async function seed() {
  if (process.env.NODE_ENV === 'production') throw new Error('Never seed demo data into production');
  await dataSource.initialize();
  const q = dataSource.createQueryRunner();
  await q.connect();
  await q.startTransaction();
  try {
    await q.query(`TRUNCATE order_status_history, refund_requests, pickups, payment_submissions, payments,
      order_items, orders, payment_methods, product_variants, product_images, products, users,
      departments, colleges RESTART IDENTITY CASCADE`);

    // 1. The 9 entities + one GCash and one Maya account each (placeholder number from the frontend)
    const collegeId: Record<string, number> = {};
    for (const e of entities) {
      const [row] = await q.query(
        `INSERT INTO colleges (code, name, entity_type, pickup_office, pickup_hours)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [e.code, e.name, UNIVERSITY_ORGS.includes(e.code) ? 'UNIVERSITY_ORG' : 'COLLEGE', e.office, e.hours],
      );
      collegeId[e.code] = row.id;
      for (const method of ['GCASH', 'MAYA']) {
        await q.query(
          `INSERT INTO payment_methods (college_id, method_type, account_name, account_number)
           VALUES ($1, $2, $3, '09170000000')`,
          [row.id, method, `${e.code} Merchandise Council`],
        );
      }
    }

    // 2. Example departments - replace with each college's real list
    for (const [code, name] of [
      ['CS', 'Department of Computer Science'],
      ['IT', 'Department of Information Technology'],
      ['IS', 'Department of Information Systems'],
    ]) {
      await q.query(`INSERT INTO departments (college_id, code, name) VALUES ($1, $2, $3)`, [collegeId.CCIS, code, name]);
    }

    // 3. Demo accounts (pre-verified). Two officers so you can test entity scope.
    const users = [
      { sid: demoUsers.student.id, name: demoUsers.student.name, email: 'alex.garcia@csu.edu.ph', pw: demoUsers.student.password, college: 'CCIS', ofc: null, entity: null },
      { sid: '2023-00128', name: 'Second Student', email: 'second.student@csu.edu.ph', pw: 'student123', college: 'CED', ofc: null, entity: null },
      { sid: '2022-00001', name: demoUsers.officer.name, email: 'ccis.officer@csu.edu.ph', pw: demoUsers.officer.password, college: 'CCIS', ofc: demoUsers.officer.id, entity: 'CCIS' },
      { sid: '2022-00002', name: 'CED Officer', email: 'ced.officer@csu.edu.ph', pw: 'officer123', college: 'CED', ofc: 'OFC-0002', entity: 'CED' },
    ];
    for (const u of users) {
      await q.query(
        `INSERT INTO users (student_id, full_name, email, password_hash, role, college_id,
           officer_code, officer_entity_id, email_verified_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())`,
        [u.sid, u.name, u.email, await bcrypt.hash(u.pw, 12), u.ofc ? 'OFFICER' : 'BUYER',
         collegeId[u.college], u.ofc, u.entity ? collegeId[u.entity] : null],
      );
    }

    // 4. Products: colors x sizes become variant rows; images become image rows
    let skipped = 0;
    for (const p of initialProducts) {
      if (!CATEGORIES.includes(p.category)) { skipped++; continue; }
      const [prod] = await q.query(
        `INSERT INTO products (college_id, name, description, price, category, event_name, event_year,
           material, fit, print_method, care)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
        [collegeId[p.entity], p.name, p.description, p.price, p.category, p.event, p.year,
         p.specs.material, p.specs.fit, p.specs.print, p.specs.care],
      );
      for (const color of p.colors) {
        for (const size of p.sizes) {
          await q.query(
            `INSERT INTO product_variants (product_id, size, color, stock_quantity) VALUES ($1, $2, $3, $4)`,
            [prod.id, size, color, p.stock[`${color}|${size}`] ?? 0],
          );
        }
      }
      const images = p.images ?? [];
      for (let i = 0; i < images.length; i++) {
        const color = Object.entries(p.imageByColor ?? {}).find(([, path]) => path === images[i])?.[0] ?? null;
        await q.query(
          `INSERT INTO product_images (product_id, file_key, color, sort_order) VALUES ($1, $2, $3, $4)`,
          [prod.id, images[i], color, i],
        );
      }
    }

    await q.commitTransaction();
    console.log(`Seeded ${entities.length} entities, ${users.length} users, ${initialProducts.length - skipped} products (${skipped} skipped)`);
  } catch (err) {
    await q.rollbackTransaction();
    throw err;
  } finally {
    await q.release();
    await dataSource.destroy();
  }
}

seed().catch((err) => { console.error(err); process.exit(1); });
