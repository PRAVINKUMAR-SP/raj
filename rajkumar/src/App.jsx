import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";


export default function App() {
  const STORAGE_KEY = "samsung_service_records_v2";

  // ================= FORM TEMPLATE =================
  const emptyForm = {
    id: "",
    callNo: "",
    serviceType: "",
    size: "",
    repairCalls: "",
    amount: "",
  };

  // ================= LOAD FROM LOCAL STORAGE =================
  const [records, setRecords] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  // ================= SAVE TO LOCAL STORAGE =================
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  // ================= HANDLE INPUT =================
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // ================= ADD / UPDATE =================
  function handleSubmit(e) {
    e.preventDefault();

    if (!form.callNo) return alert("Enter Call No");

    if (editId) {
      setRecords(
        records.map((r) => (r.id === editId ? { ...form, id: editId } : r))
      );
      setEditId(null);
    } else {
      setRecords([{ ...form, id: Date.now() }, ...records]);
    }

    setForm(emptyForm);
  }

  // ================= EDIT =================
  function editRecord(r) {
    setForm(r);
    setEditId(r.id);
  }

  // ================= DELETE =================
  function deleteRecord(id) {
    if (confirm("Delete record?")) {
      setRecords(records.filter((r) => r.id !== id));
    }
  }

  // ================= PDF DOWNLOAD =================
  const downloadPDF = () => {
  const doc = new jsPDF("landscape", "mm", "a4");

  doc.setFontSize(14);
  doc.text("RAJKUMAR SERVICE REPORT", 148, 10, { align: "center" });

  const head = [[
    "No",
    "Call No",
    "Lb / Ow / Lp",
    "Size",
    "Repair Calls",
    "Amount"
  ]];

  const body = records.map((r, i) => [
    i + 1,
    r.callNo,
    r.type,
    r.size,
    r.repair || "",
    r.amount || ""
  ]);

  autoTable(doc, {
    head,
    body,
    startY: 18,
    theme: "grid",

    styles: {
      fontSize: 10,
      cellPadding: 4,
      lineWidth: 0.6,
      lineColor: [0, 0, 0],
      valign: "middle"
    },

    headStyles: {
      fillColor: [135, 206, 235],
      textColor: [0, 0, 0],
      halign: "center",
      fontStyle: "bold"
    },

    bodyStyles: {
      halign: "center"
    },

    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 35 },
      2: { cellWidth: 30 },
      3: { cellWidth: 20 },
      4: { cellWidth: 90 },
      5: { cellWidth: 25 }
    },

    alternateRowStyles: {
      fillColor: [220, 248, 220]
    }
  });

  doc.save("service-report.pdf");
};


  // ================= UI =================
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white p-4 rounded shadow">

        <h1 className="text-2xl font-bold mb-4">
          Samsung Service Daily Report
        </h1>

        {/* ================= FORM ================= */}
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 mb-6">
          <input
            placeholder="Call No"
            name="callNo"
            value={form.callNo}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <select
            name="serviceType"
            value={form.serviceType}
            onChange={handleChange}
            className="border p-2 rounded"
          >
            <option value="">Service Type</option>
            <option>Demo</option>
            <option>Lp</option>
            <option>Ow</option>
            <option>LB</option>
            <option>RT</option>
            <option>TL</option>
            <option>AC</option>
            <option>FLT</option>
            <option>RR</option>
          </select>

          <input
            placeholder="Size"
            name="size"
            value={form.size}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            placeholder="Repair Calls"
            name="repairCalls"
            value={form.repairCalls}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <input
            placeholder="Amount"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            className="border p-2 rounded"
          />

          <button className="bg-blue-600 text-white p-2 rounded col-span-2">
            {editId ? "Update Record" : "Add Record"}
          </button>
        </form>

        {/* ================= ACTIONS ================= */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={downloadPDF}
            className="border px-4 py-2 rounded"
          >
            Download PDF
          </button>

          <button
            onClick={() => {
              if (confirm("Clear all data?")) {
                setRecords([]);
                localStorage.removeItem(STORAGE_KEY);
              }
            }}
            className="border px-4 py-2 rounded text-red-600"
          >
            Clear All
          </button>
        </div>

        {/* ================= TABLE ================= */}
        <div className="overflow-x-auto">
          <table className="w-full border">
            <thead className="bg-gray-200">
              <tr>
                <th className="border p-2">No</th>
                <th className="border p-2">Call No</th>
                <th className="border p-2">Type</th>
                <th className="border p-2">Size</th>
                <th className="border p-2">Repair Calls</th>
                <th className="border p-2">Amount</th>
                <th className="border p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.id} className="text-center">
                  <td className="border p-2">{i + 1}</td>
                  <td className="border p-2">{r.callNo}</td>
                  <td className="border p-2">{r.serviceType}</td>
                  <td className="border p-2">{r.size}</td>
                  <td className="border p-2">{r.repairCalls}</td>
                  <td className="border p-2">{r.amount}</td>
                  <td className="border p-2">
                    <button onClick={() => editRecord(r)} className="mr-2 text-blue-600">
                      Edit
                    </button>
                    <button onClick={() => deleteRecord(r.id)} className="text-red-600">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
