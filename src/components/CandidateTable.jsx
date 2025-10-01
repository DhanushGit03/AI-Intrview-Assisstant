import React from "react";
import { Table } from "antd";

/**
 * CandidateTable props:
 * - data: array of candidate objects
 * - onSelect(candidate)
 */
export default function CandidateTable({ data = [], onSelect }) {
  const columns = [
    { title: "Name", dataIndex: "name", key: "name", sorter: (a,b) => (a.name || "").localeCompare(b.name || "") },
    { title: "Email", dataIndex: "email", key: "email" },
    { title: "Phone", dataIndex: "phone", key: "phone" },
    { title: "Score", dataIndex: "score", key: "score", sorter: (a,b) => (a.score || 0) - (b.score || 0) },
    { title: "Status", dataIndex: "status", key: "status" }
  ];

  return (
    <Table
      dataSource={data.map(d => ({ ...d, key: d.id }))}
      columns={columns}
      onRow={(record) => ({
        onClick: () => onSelect(record)
      })}
      pagination={{ pageSize: 6 }}
    />
  );
}
