import { expect, test } from "bun:test"
import { EasyEdaShape } from "easyedats"
import { convertEasyEdaToCircuitJson, EASYEDA_SCHEMATIC_UNIT_TO_MM } from "lib"
import { readStrokeStyle } from "../lib/schematic/shape-style"

test("readStrokeStyle preserves transparent none strokes on filled shapes and defaults blank stroke widths", () => {
  const fillOnlyRect = EasyEdaShape.parse(
    "R~82~18~0~0~48~34~none~0~0~#E8F4F4~gge-fill-only",
  )
  expect(
    readStrokeStyle({
      shape: fillOnlyRect,
      startIndex: 6,
      fallbackColor: "#880000",
    }),
  ).toEqual({
    color: "transparent",
    width: 0,
  })

  const blankWidthLine = EasyEdaShape.parse(
    "L~20~20~130~20~#880000~~0~none~gge-default-width",
  )
  expect(
    readStrokeStyle({
      shape: blankWidthLine,
      startIndex: 4,
      fallbackColor: "#880000",
    }),
  ).toEqual({
    color: "#880000",
    width: EASYEDA_SCHEMATIC_UNIT_TO_MM,
  })

  const converted = convertEasyEdaToCircuitJson({
    source: JSON.stringify({
      head: "1~1.0~0~0",
      canvas: "CA~1000~1000~#FFFFFF~yes~#CCCCCC~5~1000~1000~line~5~pixel~5~0~0",
      shape: [
        "R~82~18~0~0~48~34~none~0~0~#E8F4F4~gge-fill-only",
        "L~20~20~130~20~#880000~~0~none~gge-default-width",
      ],
    }),
    documentId: "shape-style-test",
  })

  expect(converted.diagnostics).toEqual([])
  expect(converted.circuitJson).toContainEqual(
    expect.objectContaining({
      type: "schematic_rect",
      is_filled: true,
      fill_color: "#E8F4F4",
      color: "transparent",
      stroke_width: 0,
    }),
  )
})
