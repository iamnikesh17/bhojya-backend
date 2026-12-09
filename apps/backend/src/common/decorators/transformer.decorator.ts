import { Transform } from "class-transformer";

export const Transformer = (type: "number" | "boolean" | "string") =>
  Transform(({ value }) => {
    if (value === undefined || value === null) return value;
    if (type === "number") return Number(value);
    if (type === "boolean") return value === true || value === "true";
    return String(value);
  });
