import { useState, useMemo } from 'react';
import { Plus, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { bookings } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { cn } from '../../utils/helpers';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Bookings() {
  const { addToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2024, 7, 1)); // Aug 2024

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [firstDay, daysInMonth]);

  const getBookingsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return bookings.filter(b => b.startDate <= dateStr && b.endDate >= dateStr);
  };

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Resource Booking</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{bookings.length} bookings</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>New Booking</Button>
      </div>

      {/* Calendar */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{MONTHS[month]} {year}</h3>
          <div className="flex items-center gap-2">
            <button onClick={prev} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={next} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-slate-700 rounded-xl overflow-hidden">
          {DAYS.map(day => (
            <div key={day} className="bg-gray-50 dark:bg-slate-800 px-2 py-2 text-center text-xs font-semibold text-gray-500 dark:text-slate-400">{day}</div>
          ))}
          {calendarDays.map((day, idx) => {
            const dayBookings = getBookingsForDay(day);
            return (
              <div key={idx} className={cn(
                'bg-white dark:bg-slate-800 min-h-[80px] sm:min-h-[100px] p-1.5',
                !day && 'bg-gray-50 dark:bg-slate-800/50'
              )}>
                {day && (
                  <>
                    <span className="text-xs font-medium text-gray-700 dark:text-slate-300">{day}</span>
                    <div className="mt-1 space-y-1">
                      {dayBookings.slice(0, 2).map((b) => (
                        <div key={b.id} className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded truncate',
                          b.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        )}>
                          {b.assetName?.split(' ').slice(0, 2).join(' ')}
                        </div>
                      ))}
                      {dayBookings.length > 2 && (
                        <p className="text-[10px] text-gray-400">+{dayBookings.length - 2} more</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Booking Cards */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Upcoming Bookings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <Card key={b.id} hover>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-slate-100">{b.assetName}</h4>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{b.purpose}</p>
                </div>
                <Badge status={b.status}>{b.status}</Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400 mb-2">
                <span>{b.startDate}</span>
                <span className="text-gray-300">·</span>
                <span>{b.startTime} - {b.endTime}</span>
              </div>
              <div className="flex items-center gap-2">
                <Avatar name={b.bookedBy} size="sm" />
                <span className="text-sm text-gray-700 dark:text-slate-300">{b.bookedBy}</span>
                <span className="text-xs text-gray-400 dark:text-slate-500">({b.department})</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Book Resource" size="md">
        <div className="space-y-4">
          <Input label="Asset / Resource" placeholder="Search for an asset..." />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" />
            <Input label="End Date" type="date" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time" type="time" />
            <Input label="End Time" type="time" />
          </div>
          <Input label="Purpose" placeholder="Reason for booking" />
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-300">Please check availability before booking. Conflicting bookings will be flagged for review.</p>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Booking created successfully', 'success'); setShowModal(false); }}>Book</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
