import React from "react";
import classNames from "classnames";

export type ButtonProps = {
  active?: boolean;
} & React.DetailedHTMLProps<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  HTMLButtonElement
>;

export const Button = ({
  active,
  children,
  className,
  ...rest
}: ButtonProps) => {
  const internalClassName = classNames("gpc-returns__button", className, {
    active,
  });

  return (
    <button className={internalClassName} {...rest}>
      {children}
    </button>
  );
};

export default Button;
