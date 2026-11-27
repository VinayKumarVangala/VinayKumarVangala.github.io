import { LeaveNoteForm } from '@/components/shared/LeaveNoteForm';
import { Widget, type WidgetMotionProps } from './Widget';

export const NoteWidget = ({ className, style }: WidgetMotionProps) => (
  <Widget label="Leave a note" className={className} style={style}>
    <LeaveNoteForm compact />
  </Widget>
);
