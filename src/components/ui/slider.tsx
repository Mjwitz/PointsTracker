"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: number;
  max: number;
  onValueChange: (value: number) => void;
}

export function Slider({ className, value, max, onValueChange, ...props }: SliderProps) {
  return (
    <input
      type="range"
      min="0"
      max={max}
      step="1"
      value={value}
      onChange={(e) => onValueChange(parseFloat(e.target.value))}
      className={cn(
        "h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-blue-600",
        className
      )}
      {...props}
    />
  )
}
