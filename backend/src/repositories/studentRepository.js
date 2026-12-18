import { pool } from '../config/db.js';

const SORT_COLUMN_MAP = {
  id: 'id',
  student_number: 'student_number',
  first_name: 'first_name',
  last_name: 'last_name',
  department: 'department',
  year_level: 'year_level',
  gpa: 'gpa',
  status: 'status',
  enrollment_date: 'enrollment_date',
  created_at: 'created_at',
};

const STUDENT_COLUMNS = `
  id, student_number, first_name, last_name, email, phone,
  date_of_birth, gender, department, year_level, gpa, status,
  address, enrollment_date, created_at, updated_at
`;

function buildWhereClause({ search, status, department }) {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    const p = `$${params.length}`;
    conditions.push(
      `(student_number ILIKE ${p} OR first_name ILIKE ${p} OR last_name ILIKE ${p} OR (first_name || ' ' || last_name) ILIKE ${p})`
    );
  }

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  if (department) {
    params.push(department);
    conditions.push(`department = $${params.length}`);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereSql, params };
}

export const studentRepository = {
  async findAll({ search, status, department, page, limit, sortBy, sortOrder }) {
    const { whereSql, params } = buildWhereClause({ search, status, department });
    const sortColumn = SORT_COLUMN_MAP[sortBy] || 'created_at';
    const orderDirection = sortOrder === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * limit;

    const countSql = `SELECT COUNT(*)::int AS total FROM students ${whereSql}`;
    const countResult = await pool.query(countSql, params);
    const total = Number(countResult.rows[0]?.total || 0);

    const limitParam = `$${params.length + 1}`;
    const offsetParam = `$${params.length + 2}`;

    const dataSql = `
      SELECT ${STUDENT_COLUMNS}
      FROM students
      ${whereSql}
      ORDER BY ${sortColumn} ${orderDirection} NULLS LAST, id DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const dataResult = await pool.query(dataSql, [
      ...params,
      Number(limit),
      Number(offset),
    ]);

    return {
      rows: dataResult.rows,
      total,
    };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT ${STUDENT_COLUMNS}
       FROM students
       WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async findConflicts({ student_number, email, excludeId = null }) {
    const params = [student_number, email];
    let sql = `
      SELECT id, student_number, email
      FROM students
      WHERE (LOWER(student_number) = LOWER($1) OR LOWER(email) = LOWER($2))
    `;
    if (excludeId !== null) {
      params.push(excludeId);
      sql += ` AND id <> $${params.length}`;
    }

    const result = await pool.query(sql, params);
    return result.rows;
  },

  async create(data) {
    const result = await pool.query(
      `INSERT INTO students (
        student_number, first_name, last_name, email, phone,
        date_of_birth, gender, department, year_level, gpa,
        status, address, enrollment_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING ${STUDENT_COLUMNS}`,
      [
        data.student_number,
        data.first_name,
        data.last_name,
        data.email,
        data.phone ?? null,
        data.date_of_birth ?? null,
        data.gender,
        data.department,
        data.year_level,
        data.gpa ?? null,
        data.status,
        data.address ?? null,
        data.enrollment_date,
      ]
    );

    return result.rows[0];
  },

  async update(id, data) {
    const result = await pool.query(
      `UPDATE students SET
        student_number = $1,
        first_name = $2,
        last_name = $3,
        email = $4,
        phone = $5,
        date_of_birth = $6,
        gender = $7,
        department = $8,
        year_level = $9,
        gpa = $10,
        status = $11,
        address = $12,
        enrollment_date = $13
      WHERE id = $14
      RETURNING ${STUDENT_COLUMNS}`,
      [
        data.student_number,
        data.first_name,
        data.last_name,
        data.email,
        data.phone ?? null,
        data.date_of_birth ?? null,
        data.gender,
        data.department,
        data.year_level,
        data.gpa ?? null,
        data.status,
        data.address ?? null,
        data.enrollment_date,
        id,
      ]
    );

    return result.rows[0] || null;
  },

  async remove(id) {
    const result = await pool.query('DELETE FROM students WHERE id = $1', [id]);
    return result.rowCount > 0;
  },

  async getStats() {
    const summaryResult = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COALESCE(SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END), 0)::int AS active,
        COALESCE(SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END), 0)::int AS inactive,
        COALESCE(SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END), 0)::int AS graduated,
        COALESCE(SUM(CASE WHEN status = 'Suspended' THEN 1 ELSE 0 END), 0)::int AS suspended,
        COUNT(DISTINCT department)::int AS total_departments
      FROM students
    `);

    const deptResult = await pool.query(`
      SELECT DISTINCT department
      FROM students
      ORDER BY department ASC
    `);

    const summary = summaryResult.rows[0] || {};
    return {
      total: Number(summary.total || 0),
      active: Number(summary.active || 0),
      inactive: Number(summary.inactive || 0),
      graduated: Number(summary.graduated || 0),
      suspended: Number(summary.suspended || 0),
      totalDepartments: Number(summary.total_departments || 0),
      departments: deptResult.rows.map((row) => row.department),
    };
  },
};
