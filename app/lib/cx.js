/** Assemble des classes CSS en ignorant les valeurs vides : cx("a", cond && "b"). */
export const cx = (...classes) => classes.filter(Boolean).join(" ");
