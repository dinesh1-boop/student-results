import { useState } from 'react';

const subjects = ['Math', 'Science', 'English', 'History', 'Computer'];
const blank = { name: '', roll: '', marks: subjects.map(() => '') };
const grade = p => p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B' : p >= 60 ? 'C' : p >= 50 ? 'D' : 'F';
const style = { maxWidth: 850, margin: '30px auto', padding: 20, fontFamily: 'Arial, sans-serif', color: '#243047' };

export default function App() {
  const [students, setStudents] = useState(() => JSON.parse(localStorage.getItem('students') || '[]'));
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [report, setReport] = useState(null);
  const save = list => { setStudents(list); localStorage.setItem('students', JSON.stringify(list)); };
  const update = (key, value) => setForm({ ...form, [key]: value });

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.roll.trim() || form.marks.some(m => m === '' || +m < 0 || +m > 100)) return alert('Enter name, roll number, and marks from 0 to 100.');
    if (students.some(s => s.roll === form.roll.trim() && s.id !== editing)) return alert('Roll number already exists.');
    const student = { ...form, id: editing || Date.now(), name: form.name.trim(), roll: form.roll.trim(), marks: form.marks.map(Number) };
    save(editing ? students.map(s => s.id === editing ? student : s) : [...students, student]);
    setForm(blank); setEditing(null);
  }
  function edit(s) { setForm({ name: s.name, roll: s.roll, marks: s.marks.map(String) }); setEditing(s.id); }
  function remove(s) { if (confirm(`Delete ${s.name}?`)) save(students.filter(x => x.id !== s.id)); }
  const result = s => { const total = s.marks.reduce((a, b) => a + b, 0); const percentage = total / subjects.length; return { total, percentage, grade: grade(percentage) }; };
  const visible = students.filter(s => `${s.name} ${s.roll}`.toLowerCase().includes(search.toLowerCase()));

  return <main style={style}>
    <h1>Student Results</h1>
    <form onSubmit={submit} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', marginBottom: 24 }}>
      <input placeholder="Student name" value={form.name} onChange={e => update('name', e.target.value)} required />
      <input placeholder="Roll number" value={form.roll} onChange={e => update('roll', e.target.value)} required />
      {subjects.map((s, i) => <label key={s}>{s}<input aria-label={`${s} marks`} type="number" min="0" max="100" placeholder="0–100" value={form.marks[i]} onChange={e => update('marks', form.marks.map((m, n) => n === i ? e.target.value : m))} required /></label>)}
      <button>{editing ? 'Save changes' : 'Add student'}</button>{editing && <button type="button" onClick={() => { setForm(blank); setEditing(null); }}>Cancel</button>}
    </form>
    <input placeholder="Search name or roll number" value={search} onChange={e => setSearch(e.target.value)} />
    <div style={{ overflowX: 'auto' }}><table cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
      <thead><tr>{['Name', 'Roll', 'Total / 500', 'Percent', 'Grade', 'Actions'].map(x => <th key={x}>{x}</th>)}</tr></thead>
      <tbody>{visible.map(s => { const r = result(s); return <tr key={s.id}>
        <td>{s.name}</td><td>{s.roll}</td><td>{r.total}</td><td>{r.percentage.toFixed(1)}%</td><td>{r.grade}</td>
        <td><button onClick={() => setReport(s)}>Report / Print</button> <button onClick={() => edit(s)}>Edit</button> <button onClick={() => remove(s)}>Delete</button></td>
      </tr>; })}</tbody>
    </table></div>
    {report && <section id="report" style={{ border: '1px solid #bbb', padding: 20, marginTop: 24 }}>
      <button className="no-print" onClick={() => window.print()}>Print</button> <button className="no-print" onClick={() => setReport(null)}>Close</button>
      <h2>Student Result Report</h2><p>{report.name} · Roll: {report.roll}</p>
      {subjects.map((s, i) => <p key={s}>{s}: {report.marks[i]} / 100</p>)}
      <p>Total: {result(report).total} / 500 · Percentage: {result(report).percentage.toFixed(1)}% · Grade: {result(report).grade}</p>
    </section>}
    <style>{`body{margin:0;background:#f6f7fb}input,button{padding:9px;margin:4px;border:1px solid #ccd1dc;border-radius:5px}button{cursor:pointer;background:#fff}th,td{border-bottom:1px solid #ddd}@media print{body *{visibility:hidden}#report,#report *{visibility:visible}#report{position:absolute;left:0;top:0;width:90%;border:0!important}.no-print{display:none}}`}</style>
  </main>;
}