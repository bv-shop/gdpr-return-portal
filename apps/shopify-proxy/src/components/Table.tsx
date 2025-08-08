import React from "react";

export type TableProps = {
  children?: React.ReactNode;
};

export const Table = ({ children }: TableProps) => {
  return (
    <div className="table-container">
      <table className="table">{children}</table>
    </div>
  );
};

export default Table;
