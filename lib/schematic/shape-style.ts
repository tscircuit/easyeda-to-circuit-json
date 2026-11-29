import type { EasyEdaShape } from "easyedats"
import { convertEasyEdaLength } from "./coordinates"

export interface EasyEdaStrokeStyle {
  color: string
  width: number
}

export function readStrokeStyle({
  shape,
  startIndex,
  fallbackColor,
}: {
  shape: EasyEdaShape
  startIndex: number
  fallbackColor: string
}): EasyEdaStrokeStyle {
  const strokeIndex =
    (shape.token === "A" || shape.token === "PI") && startIndex === 1
      ? 2
      : startIndex
  const strokeField = shape.fields[strokeIndex]?.trim()
  if (strokeField === "none" || strokeField === "transparent") {
    return {
      color: "transparent",
      width: 0,
    }
  }
  const color =
    strokeField?.startsWith("#") || strokeField?.startsWith("rgb")
      ? strokeField
      : fallbackColor
  const trimmedWidth = shape.fields[strokeIndex + 1]?.trim()
  const parsedWidth = trimmedWidth ? Number(trimmedWidth) : Number.NaN
  return {
    color,
    width: convertEasyEdaLength(
      Number.isFinite(parsedWidth) && parsedWidth >= 0 ? parsedWidth : 1,
    ),
  }
}

export function readFillColor(field: string | undefined) {
  if (!field || field === "none" || field === "transparent") return undefined
  return field
}

export function readEasyEdaFontSize({
  shape,
  fieldIndex,
  fallbackSize,
}: {
  shape: EasyEdaShape
  fieldIndex: number
  fallbackSize: number
}) {
  const numericPart = Number.parseFloat(shape.fields[fieldIndex] ?? "")
  return convertEasyEdaLength(
    Number.isFinite(numericPart) ? numericPart : fallbackSize,
  )
}
