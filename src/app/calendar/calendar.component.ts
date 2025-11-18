import { Component, ViewEncapsulation } from '@angular/core';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { HttpClientModule, HttpClient } from '@angular/common/http';
@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [FullCalendarModule, HttpClientModule],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
})
export class CalendarComponent {
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    events: [],
    selectable: true,
    editable: true,
    eventClick: this.handleEventClick.bind(this),
  };
  

  constructor(private http: HttpClient) {}
  ngOnInit() {
    this.http.get('http://localhost:4000/api/user/workorders').subscribe((data: any) => {
      const userEmail = sessionStorage.getItem('userEmail');
      const userEmployeeid = sessionStorage.getItem('userEmployeeid');
      const userDesignation = sessionStorage.getItem('userDesignation');
      const userDepartment = sessionStorage.getItem('userDepartment');
  
      // ✅ Filter based on role
      let filteredData = data;
  
      if (userDesignation === 'manager' || userDesignation === 'supervisor') {
        // Show only data of the same department
        filteredData = data.filter((order: { department: string | null; }) => order.department === userDepartment);
      } else if (userDesignation === 'user') {
        // Show only data assigned to this user
        filteredData = data.filter((order: { assignedto: string | null; }) => order.assignedto === userEmployeeid);
      }
      // 'admin' sees all data – no filter needed
      console.log('All work orders:', filteredData);
      // ✅ Map filtered data to calendar events
      this.calendarOptions.events = filteredData.map((order: any) => ({
        title: `${order.workorderid} - ${order.fullname} - ${order.status}`, 
        date: this.formatDate(order.duedate),
        classNames: [this.getEventClass(order.status)],
        extendedProps: { 
          assignedTo: order.assignedto,
          fullname: order.fullname,
          status: order.status
        }
      }));
    });
  }
  
  
  getEventClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'fc-event-pending';
      case 'in progress':
        return 'fc-event-in-progress';
      case 'completed':
        return 'fc-event-completed';
      case 'Reopening':
        return 'fc-event-overdue';
        case 'Closed':
        return 'fc-event-Closed';
      default:
        return 'fc-event-default';
    }
  }
  // ✅ Function to format date properly
  formatDate(dateString: string): string {
    // If the date is in format "dd/MM/yyyy", convert it to "yyyy-MM-dd"
    const parts = dateString.split('/');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`; // Convert to "YYYY-MM-DD"
    }
    return dateString; // If already in correct format, return as is
  }
  // ✅ Event Click Handler
  handleEventClick(info: any) {
    const event = info.event;
    alert(`Work Order: ${event.title}\nFull Name: ${event.extendedProps.fullname}\nAssigned To: ${event.extendedProps.assignedTo}\nStatus: ${event.extendedProps.status}`);
  }
}
