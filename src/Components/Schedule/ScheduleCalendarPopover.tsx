import { useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/Components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover'
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader'
import { useGetScheduleCalendarQuery } from '@/redux/features/visits/visitsApi'

interface Props {
  value: Date
  onSelect: (date: Date) => void
}

const pad = (n: number) => String(n).padStart(2, '0')
const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function ScheduleCalendarPopover({ value, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const [viewMonth, setViewMonth] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1))

  const from = toISODate(viewMonth)
  const to = toISODate(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0))
  const { data, isFetching } = useGetScheduleCalendarQuery({ from, to }, { skip: !open })
  const days = data?.data?.days ?? []
  const countsByDate = new Map(days.map((d) => [d.date, d]))

  const firstWeekday = viewMonth.getDay()
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1))]

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (v) setViewMonth(new Date(value.getFullYear(), value.getMonth(), 1))
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="bg-[#F5F5F5] border-[#E5E5E5] text-base font-medium px-4 text-[#16171A] rounded-md shadow-none hover:bg-gray-200/50 justify-center"
        >
          <CalendarIcon className="size-4" />
          Full calendar
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-3">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            className="size-7 flex items-center justify-center rounded-md hover:bg-gray-100 cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-sm font-semibold text-[#16171A]">{viewMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
          <button
            type="button"
            onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            className="size-7 flex items-center justify-center rounded-md hover:bg-gray-100 cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {isFetching ? (
          <div className="py-10 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((w) => (
                <div key={w} className="text-center text-[10px] font-medium text-[#9A9CA3]">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (!d) return <div key={i} />
                const iso = toISODate(d)
                const count = countsByDate.get(iso)
                const isSelected = iso === toISODate(value)
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => {
                      onSelect(d)
                      setOpen(false)
                    }}
                    className="relative aspect-square rounded-md flex flex-col items-center justify-center text-xs cursor-pointer hover:bg-gray-100 transition-colors"
                    style={{
                      backgroundColor: isSelected ? '#1668D6' : 'transparent',
                      color: isSelected ? '#fff' : '#16171A',
                    }}
                  >
                    <span>{d.getDate()}</span>
                    {count && count.total > 0 && (
                      <span
                        className="absolute bottom-0.5 size-1 rounded-full"
                        style={{ backgroundColor: isSelected ? '#fff' : count.unassigned > 0 ? '#C77A0A' : '#0F9F6E' }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-[#E8E8E4] text-[10px] text-[#9A9CA3]">
              <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-[#0F9F6E]" /> All assigned</span>
              <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-[#C77A0A]" /> Has unassigned</span>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
