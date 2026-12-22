import { SheetClose, SheetContent, SheetDescription, SheetRoot, SheetTitle, SheetTrigger } from './sheet';

export const Sheet = {
  Root: SheetRoot,
  Trigger: SheetTrigger,
  Content: SheetContent,
  Title: SheetTitle,
  Description: SheetDescription,
  Close: SheetClose,
};
export { type SheetActionProps, type SheetContentProps, type SheetRootProps, type SheetTextProps, useSheet } from './sheet';
export { sheetStyles } from './sheet.styles';
