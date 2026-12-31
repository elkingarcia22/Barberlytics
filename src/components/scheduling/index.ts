// Agenda: la rejilla del día por recurso, la ocupación del mes y el selector de hora.
export { ResourceDayGrid, type ResourceDayGridProps } from "./ResourceDayGrid";
export { ScheduleEventCard, ScheduleColorDot, ScheduleMarkers, type ScheduleEventCardProps } from "./ScheduleEventCard";
export { MonthOccupancyGrid, type MonthOccupancyGridProps, type MonthOccupancyDay } from "./MonthOccupancyGrid";
export { TimeSlotPicker, type TimeSlotPickerProps } from "./TimeSlotPicker";
export { DayStrip, type DayStripProps } from "./DayStrip";
export { TimeSlotGroups, type TimeSlotGroupsProps, type TimeSlotGroup, type TimeSlotOption } from "./TimeSlotGroups";
export { ShiftWeekGrid, type ShiftWeekGridProps } from "./ShiftWeekGrid";
export { useScheduleDrag, type DragPreview, type DragMode, type ScheduleDropIn } from "./useScheduleDrag";
export { useScheduleCarry, ScheduleCarryGhost, type Carrying } from "./useScheduleCarry";
export type {
  ScheduleResource,
  ScheduleResourceAlert,
  ScheduleEvent,
  ScheduleEventKind,
  ScheduleColor,
  ScheduleTone,
  ScheduleFill,
  ScheduleEventAction,
  ScheduleEventGroup,
  ScheduleEventSegment,
  ScheduleMarker,
  ScheduleMarkerIcon,
  ScheduleDrop,
  ScheduleDropValidator,
  ScheduleSlot,
  ScheduleResourceAction,
  ScheduleWorkingHours,
  ShiftDay,
  ShiftRow,
} from "./scheduleTypes";
export {
  atMinutes,
  minutesOfDay,
  parseClock,
  snapMinutes,
  slotMinutes,
  isWorkingAt,
  workingMinutes,
  earliestWorkingMinute,
  eventMinutes,
  eventSpan,
  hoursWithBlocks,
  eventsForResource,
  rangesOverlap,
  occupiesSlot,
  findConflicts,
  layoutEvents,
  occupancyRate,
  weekHours,
  nowPercent,
  formatClock,
  formatClockRange,
  initialsOf,
  SLOT_HEIGHT_PX,
  SCHEDULE_DENSITIES,
  SCHEDULE_COLOR_COUNT,
  SCHEDULE_COLUMN_MIN_PX,
  SCHEDULE_COLUMN_MAX_PX,
  clampColumnWidth,
  scheduleColorClass,
  type ScheduleDensity,
} from "./scheduleUtils";
export { scheduleColorHex, scheduleColorProps } from "./scheduleColors";
export * from "./ScheduleSkeletons";
export * from "./ShiftWeekCompact";
