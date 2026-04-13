import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker, getDefaultClassNames } from 'react-day-picker'

import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      className={cn(
        'w-fit rounded-lg border bg-background p-3 [--cell-size:2rem]',
        className,
      )}
      classNames={{
        root: cn(defaultClassNames.root, 'w-fit'),
        months: cn(defaultClassNames.months, 'relative flex flex-col gap-4 md:flex-row'),
        month: cn(defaultClassNames.month, 'flex w-full flex-col gap-4'),
        month_caption: cn(defaultClassNames.month_caption, 'relative mx-10 flex h-(--cell-size) items-center justify-center'),
        caption_label: cn(defaultClassNames.caption_label, 'text-sm font-medium'),
        nav: cn(defaultClassNames.nav, 'absolute inset-x-0 top-0 flex h-(--cell-size) items-center justify-between'),
        button_previous: cn(
          buttonVariants({ variant: 'outline' }),
          'size-(--cell-size) rounded-md border-none bg-transparent p-0 opacity-60 hover:opacity-100',
        ),
        button_next: cn(
          buttonVariants({ variant: 'outline' }),
          'size-(--cell-size) rounded-md border-none bg-transparent p-0 opacity-60 hover:opacity-100',
        ),
        month_grid: cn(defaultClassNames.month_grid, 'w-full border-collapse'),
        weekdays: cn(defaultClassNames.weekdays, 'flex'),
        weekday: cn(defaultClassNames.weekday, 'size-(--cell-size) text-muted-foreground text-[0.8rem] font-normal'),
        week: cn(defaultClassNames.week, 'mt-1 flex w-full'),
        day: cn(defaultClassNames.day, 'relative size-(--cell-size) p-0 text-center text-sm'),
        day_button: cn(
          defaultClassNames.day_button,
          buttonVariants({ variant: 'ghost' }),
          'size-(--cell-size) rounded-md p-0 font-normal',
        ),
        selected: cn(defaultClassNames.selected, 'rounded-md bg-primary text-primary-foreground [&>button]:bg-primary [&>button]:text-primary-foreground'),
        today: cn(defaultClassNames.today, 'rounded-md border border-input'),
        outside: cn(defaultClassNames.outside, 'text-muted-foreground opacity-50'),
        disabled: cn(defaultClassNames.disabled, 'text-muted-foreground opacity-50'),
        range_middle: cn(defaultClassNames.range_middle, 'bg-accent text-accent-foreground'),
        hidden: cn(defaultClassNames.hidden, 'invisible'),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className, ...chevronProps }) =>
          orientation === 'left' ? (
            <ChevronLeft className={cn('h-4 w-4', className)} {...chevronProps} />
          ) : (
            <ChevronRight className={cn('h-4 w-4', className)} {...chevronProps} />
          ),
      }}
      {...props}
    />
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }







