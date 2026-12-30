import { motion } from "motion/react";

export function ImageBlur({ src }: { src: string }) {
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-3xl contrast-300"
    />
  );
}
