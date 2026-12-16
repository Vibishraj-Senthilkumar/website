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

function buildWhereClause({ search, status, department }) {
  const conditions = [];
  const params = [];

  if (search) {
    const like = `%${search}%`;
    conditions.push(
      "(student_number LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR CONCAT(first_name, ' ', last_name) LIKE ?)"
    );
    params.push(like, like, like, like);
  }

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (department) {
    conditions.push('department = ?');
    params.push(department);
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

    const countSql = `SELECT COUNT(*) AS total FROM students ${whereSql}`;
    const [countRows] = await pool.query(countSql, params);
    const total = Number(countRows[0]?.total || 0);

    const dataSql = `
      SELECT
        id, student_number, first_name, last_name, email, phone,
        date_of_birth, gender, department, year_level, gpa, status,
        address, enrollment_date, created_at, updated_at
      FROM students
      ${whereSql}
      ORDER BY ${sortColumn} ${orderDirection}, id DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(dataSql, [...params, Number(limit), Number(offset)]);

    return {
      rows,
      total,
    };
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT
        id, student_number, first_name, last_name, email, phone,
        date_of_birth, gender, department, year_level, gpa, status,
        address, enrollment_date, created_at, updated_at
      FROM students
      WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findConflicts({ student_number, email, excludeId = null }) {
    const params = [student_number, email];
    let sql = `
      SELECT id, student_number, email
      FROM students
      WHERE (student_number = ? OR email = ?)
    `;
    if (excludeId !== null) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO students (
        student_number, first_name, last_name, email, phone,
        date_of_birth, gender, department, year_level, gpa,
        status, address, enrollment_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

    return this.findById(result.insertId);
  },

  async update(id, data) {
    await pool.query(
      `UPDATE students SET
        student_number = ?,
        first_name = ?,
        last_name = ?,
        email = ?,
        phone = ?,
        date_of_birth = ?,
        gender = ?,
        department = ?,
        year_level = ?,
        gpa = ?,
        status = ?,
        address = ?,
        enrollment_date = ?
      WHERE id = ?`,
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

    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async getStats() {
    const [summaryRows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactive,
        SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END) AS graduated,
        SUM(CASE WHEN status = 'Suspended' THEN 1 ELSE 0 END) AS suspended,
        COUNT(DISTINCT department) AS total_departments
      FROM students
    `);

    const [deptRows] = await pool.query(`
      SELECT DISTINCT department
      FROM students
      ORDER BY department ASC
    `);

    const summary = summaryRows[0] || {};
    return {
      total: Number(summary.total || 0),
      active: Number(summary.active || 0),
      inactive: Number(summary.inactive || 0),
      graduated: Number(summary.graduated || 0),
      suspended: Number(summary.suspended || 0),
      totalDepartments: Number(summary.total_departments || 0),
      departments: deptRows.map((row) => row.department),
    };
  },
};
