import { MigrationInterface, QueryRunner } from 'typeorm';

const ORDER_STATUSES = `'PENDING_VERIFICATION','READY_FOR_PICKUP','CLAIMED','REJECTED'`;

export class InitialSchema1765400000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(String.raw`
      CREATE TABLE colleges (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        code VARCHAR(10) NOT NULL UNIQUE CHECK (code ~ '^[A-Z]{2,10}$'),
        name VARCHAR(150) NOT NULL,
        entity_type VARCHAR(20) NOT NULL CHECK (entity_type IN ('COLLEGE','UNIVERSITY_ORG')),
        pickup_office VARCHAR(200) NOT NULL,
        pickup_hours VARCHAR(100) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE departments (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE RESTRICT,
        code VARCHAR(20) NOT NULL,
        name VARCHAR(150) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        UNIQUE (college_id, code),
        UNIQUE (id, college_id)
      );

      CREATE TABLE users (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        student_id VARCHAR(10) NOT NULL UNIQUE CHECK (student_id ~ '^[0-9]{4}-[0-9]{5}$'),
        full_name VARCHAR(150) NOT NULL CHECK (length(trim(full_name)) > 0),
        email VARCHAR(254) NOT NULL CHECK (email ~* '^[^@\s]+@csu\.edu\.ph$'),
        phone_number VARCHAR(13) CHECK (phone_number ~ '^\+639[0-9]{9}$'),
        password_hash TEXT NOT NULL,
        role VARCHAR(10) NOT NULL DEFAULT 'BUYER' CHECK (role IN ('BUYER','OFFICER')),
        college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE RESTRICT,
        department_id INTEGER,
        officer_code VARCHAR(10) UNIQUE CHECK (officer_code ~ '^OFC-[0-9]{4}$'),
        officer_entity_id INTEGER REFERENCES colleges(id) ON DELETE RESTRICT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        email_verified_at TIMESTAMPTZ,
        email_verification_token_hash TEXT,
        email_verification_expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        FOREIGN KEY (department_id, college_id) REFERENCES departments(id, college_id) ON DELETE RESTRICT,
        CHECK ((role = 'OFFICER') = (officer_code IS NOT NULL AND officer_entity_id IS NOT NULL)),
        CHECK ((email_verification_token_hash IS NULL) = (email_verification_expires_at IS NULL))
      );
      CREATE UNIQUE INDEX users_email_uq ON users (lower(email));

      CREATE TABLE products (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE RESTRICT,
        department_id INTEGER,
        name VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        price NUMERIC(10,2) NOT NULL CHECK (price > 0),
        category VARCHAR(20) NOT NULL
          CHECK (category IN ('SHIRT','JACKET','TOTE','LANYARD','PIN','KEYCHAIN','POSTER')),
        event_name VARCHAR(50) NOT NULL,
        event_year SMALLINT NOT NULL CHECK (event_year BETWEEN 2020 AND 2100),
        material VARCHAR(100), fit VARCHAR(100), print_method VARCHAR(100), care VARCHAR(100),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        FOREIGN KEY (department_id, college_id) REFERENCES departments(id, college_id) ON DELETE RESTRICT
      );
      CREATE INDEX products_college_idx ON products (college_id);

      CREATE TABLE product_images (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        file_key TEXT NOT NULL,
        color VARCHAR(30),
        sort_order SMALLINT NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
        UNIQUE (product_id, sort_order)
      );

      CREATE TABLE product_variants (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
        size VARCHAR(20) NOT NULL DEFAULT 'ONE',
        color VARCHAR(30) NOT NULL,
        stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        UNIQUE (product_id, size, color)
      );

      CREATE TABLE orders (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_code VARCHAR(10) NOT NULL UNIQUE CHECK (order_code ~ '^CSU-[0-9A-F]{6}$'),
        buyer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (status IN (${ORDER_STATUSES})),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX orders_buyer_idx ON orders (buyer_id);

      CREATE TABLE order_items (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
        product_variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
        quantity SMALLINT NOT NULL DEFAULT 1 CHECK (quantity = 1),
        unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price > 0),
        item_snapshot JSONB NOT NULL CHECK (
          jsonb_typeof(item_snapshot) = 'object'
          AND item_snapshot ? 'product_name' AND item_snapshot ? 'size' AND item_snapshot ? 'color')
      );
      CREATE INDEX order_items_variant_idx ON order_items (product_variant_id);

      CREATE TABLE payment_methods (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE RESTRICT,
        method_type VARCHAR(10) NOT NULL CHECK (method_type IN ('GCASH','MAYA')),
        account_name VARCHAR(150) NOT NULL,
        account_number VARCHAR(11) NOT NULL CHECK (account_number ~ '^09[0-9]{9}$'),
        qr_image_key TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        UNIQUE (college_id, method_type, account_number)
      );

      CREATE TABLE payments (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
        payment_method_id INTEGER NOT NULL REFERENCES payment_methods(id) ON DELETE RESTRICT,
        acknowledgment_no VARCHAR(30) UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      CREATE TABLE payment_submissions (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        payment_id INTEGER NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
        reference_number VARCHAR(20) NOT NULL CHECK (reference_number ~ '^[0-9]{8,20}$'),
        amount_paid NUMERIC(10,2) NOT NULL CHECK (amount_paid > 0),
        receipt_file_key TEXT NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION'
          CHECK (status IN ('PENDING_VERIFICATION','APPROVED','REJECTED')),
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        reviewed_by INTEGER REFERENCES users(id) ON DELETE RESTRICT,
        reviewed_at TIMESTAMPTZ,
        review_reason TEXT,
        CONSTRAINT review_fields CHECK (
          (status = 'PENDING_VERIFICATION') = (reviewed_by IS NULL AND reviewed_at IS NULL)),
        CONSTRAINT reject_reason CHECK (
          status <> 'REJECTED' OR (review_reason IS NOT NULL AND length(trim(review_reason)) > 0))
      );
      CREATE UNIQUE INDEX one_pending_receipt ON payment_submissions (payment_id)
        WHERE status = 'PENDING_VERIFICATION';
      CREATE UNIQUE INDEX one_approved_receipt ON payment_submissions (payment_id)
        WHERE status = 'APPROVED';
      CREATE UNIQUE INDEX reference_number_used ON payment_submissions (reference_number)
        WHERE status <> 'REJECTED';

      CREATE TABLE pickups (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
        claim_code VARCHAR(12) NOT NULL UNIQUE,
        issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        claimed_at TIMESTAMPTZ,
        released_by INTEGER REFERENCES users(id) ON DELETE RESTRICT,
        CHECK ((claimed_at IS NULL) = (released_by IS NULL))
      );

      CREATE TABLE refund_requests (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
        reason VARCHAR(200) NOT NULL CHECK (length(trim(reason)) > 0),
        status VARCHAR(10) NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','REFUNDED','REJECTED')),
        requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        resolved_by INTEGER REFERENCES users(id) ON DELETE RESTRICT,
        resolved_at TIMESTAMPTZ,
        CHECK ((status = 'REQUESTED') = (resolved_by IS NULL AND resolved_at IS NULL))
      );

      CREATE TABLE order_status_history (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
        from_status VARCHAR(30) CHECK (from_status IN (${ORDER_STATUSES})),
        to_status VARCHAR(30) NOT NULL CHECK (to_status IN (${ORDER_STATUSES})),
        changed_by INTEGER REFERENCES users(id) ON DELETE RESTRICT,
        reason TEXT,
        changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE IF EXISTS order_status_history, refund_requests, pickups,
      payment_submissions, payments, payment_methods, order_items, orders, product_variants,
      product_images, products, users, departments, colleges CASCADE`);
  }
}
