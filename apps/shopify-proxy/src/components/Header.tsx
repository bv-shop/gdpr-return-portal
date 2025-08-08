import React from "react";

export type HeaderProps = {
  children: React.ReactNode;
};

export const Header = ({ children }: HeaderProps) => {
  return <h1 className="gpc-header">{children}</h1>;
};

export default Header;
