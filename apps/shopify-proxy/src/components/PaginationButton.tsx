import classNames from "classnames";
import React from "react";

export type PaginationButtonProps = {
  children?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
};

export const PaginationButton = ({
  children,
  active,
  onClick,
}: PaginationButtonProps) => {
  const internalClassName = classNames("pagination-button", {
    active,
  });
  return (
    <button className={internalClassName} onClick={onClick}>
      {children}
    </button>
  );
};

export default PaginationButton;
