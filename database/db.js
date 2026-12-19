import Database from "better-sqlite3";
const db = new Database("app.db");
db.exec(`
    create table if not exists users(
    id integer primary key autoincrement,
    named text not null
    );

    create table if not exists employees(
    employee_id integer not null unique
        check(typeof(employee_id) = 'integer' and employee_id >= 0),
    name text not null
        check(length(name) between 2 and 20),
    department text not null
        check(department in ('경영', '인사', 'IT', '보안팀')),
    position text not null
        check(position in ('부장', '과장', '대리', '사원'))
    )
`);