export const day = (n = 0) => { const d = new Date(Date.now() + n * 864e5); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) }
// field = key:Label:type  (type: text, number, date, @collection, or A,B,C)
const S = (title, group, fields) => ({ title, group, fields: fields.split('|').map(f => { const [k, label, type = 'text'] = f.split(':'); return { k, label, type } }) })
const task = 'New,Assigned,In Progress,Completed,Cancelled'
export const schemas = {
  reservations: S('Reservations', 'Overview', 'guest:Guest:@guests|room:Room:@rooms|in:Check-in:date|out:Check-out:date|status:Status:Pending,Confirmed,Checked In,Checked Out,Cancelled,No Show|adults:Adults:number|children:Children:number|source:Source:Walk-in,Phone,Website,Agent|requests:Special requests|notes:Notes'),
  rooms: S('Rooms', 'Overview', 'name:Room number|type:Type:Standard,Deluxe,Executive Suite,Presidential Suite|floor:Floor:number|rate:Nightly rate (₦):number|status:Status:Available,Occupied,Reserved,Cleaning,Maintenance,Out of Service|capacity:Capacity:number|amenities:Amenities'),
  guests: S('Guests', 'Overview', 'name:Full name|phone:Phone|email:Email|country:Country|tag:Tag:Regular,VIP|address:Address|idno:ID (demo only)|preferences:Preferences|notes:Internal notes'),
  menu: S('Menu', 'Operations', 'name:Item|category:Category:Food,Drinks,Dessert|price:Price (₦):number|status:Availability:Available,Unavailable'),
  orders: S('Restaurant orders', 'Operations', 'item:Menu item:@menu|qty:Quantity:number|table:Table|date:Date:date|status:Status:New,Confirmed,Preparing,Ready,Served,Completed,Cancelled'),
  tables: S('Table reservations', 'Operations', 'name:Booked by|table:Table|date:Date:date|time:Time|people:People:number|status:Status:Booked,Seated,Completed,Cancelled'),
  requests: S('Room service', 'Operations', `room:Room:@rooms|guest:Guest:@guests|category:Category:Food,Drinks,Towels,Toiletries,Laundry,Housekeeping,Maintenance,Other|details:Details|time:Time submitted|staff:Assigned to:@staff|status:Status:${task}`),
  housekeeping: S('Housekeeping', 'Operations', 'room:Room:@rooms|task:Task|staff:Assigned to:@staff|priority:Priority:Low,Normal,High,Urgent|date:Date:date|status:Status:Pending,Assigned,In Progress,Completed,Inspected'),
  maintenance: S('Maintenance', 'Operations', `room:Room:@rooms|issue:Issue|staff:Technician:@staff|priority:Priority:Low,Normal,High,Urgent|date:Date:date|status:Status:${task}|notes:Repair notes`),
  staff: S('Staff', 'Operations', 'name:Full name|job:Job title|department:Department:Front Office,Housekeeping,Restaurant,Kitchen,Security,Maintenance,Finance,Management|phone:Phone|shift:Shift:Morning,Afternoon,Night|status:Status:Active,On Leave,Inactive|email:Email|hired:Date employed:date'),
  inventory: S('Inventory', 'Operations', 'name:Item|category:Category:Food,Drinks,Cleaning,Toiletries,Linens,Equipment,General|qty:In stock:number|min:Reorder level:number|cost:Unit cost (₦):number|supplier:Supplier'),
  payments: S('Finance', 'Business', 'res:Reservation:@reservations|dept:Revenue type:Room,Restaurant,Room Service,Other,Refund|amount:Amount (₦):number|method:Method:Cash,Bank transfer,POS,Card,Online|date:Date:date'),
  expenses: S('Expenses', 'Business', 'name:Description|category:Category:Utilities,Supplies,Salaries,Repairs,Other|amount:Amount (₦):number|date:Date:date'),
  invoices: S('Invoices', 'Business', 'guest:Guest:@guests|details:Details|amount:Amount (₦):number|date:Date:date|status:Status:Unpaid,Paid,Cancelled'),
  users: S('User management', 'Configuration', 'name:Name|email:Email|role:Role:Admin,Manager,Receptionist,Accountant,Housekeeper,Restaurant Staff,Maintenance Staff')
}
const rows = (p, keys, list) => list.map((r, i) => Object.fromEntries([['id', p + (i + 1)], ...keys.split(' ').map((k, j) => [k, r[j]])]))
export const seed = () => ({
  rooms: rows('R', 'name type floor rate status capacity amenities', [['101','Standard',1,35000,'Occupied',2,'Wi-Fi, AC'],['102','Standard',1,35000,'Available',2,'Wi-Fi, AC'],['201','Deluxe',2,55000,'Reserved',2,'Wi-Fi, AC, Minibar'],['202','Deluxe',2,55000,'Cleaning',3,'Wi-Fi, AC, Minibar'],['301','Executive Suite',3,95000,'Occupied',3,'Lounge, Minibar'],['401','Presidential Suite',4,220000,'Available',4,'Lounge, Kitchen']]),
  guests: rows('G', 'name phone email country tag', [['Adebayo Ogunleye','0803 000 0001','adebayo@example.com','Nigeria','VIP'],['Chiamaka Okafor','0805 000 0002','chiamaka@example.com','Nigeria','Regular'],['Ibrahim Musa','0806 000 0003','ibrahim@example.com','Nigeria','Regular'],['Funke Adeyemi','0810 000 0004','funke@example.com','Nigeria','VIP']]),
  reservations: rows('BK', 'guest room in out status adults children source', [['Adebayo Ogunleye','301',day(-2),day(0),'Checked In',2,0,'Phone'],['Chiamaka Okafor','201',day(0),day(3),'Confirmed',1,0,'Website'],['Ibrahim Musa','101',day(-1),day(2),'Checked In',1,0,'Walk-in'],['Funke Adeyemi','401',day(4),day(6),'Pending',2,1,'Agent']]),
  payments: rows('P', 'res dept amount method date', [['BK1','Room',190000,'POS',day(-2)],['BK3','Room',70000,'Bank transfer',day(-1)],['','Restaurant',28500,'Cash',day(0)],['','Room Service',12000,'Card',day(-3)],['BK2','Room',55000,'Online',day(-4)]]),
  menu: rows('M', 'name category price status', [['Jollof rice and chicken','Food',6500,'Available'],['Pounded yam and egusi','Food',7500,'Available'],['Chapman','Drinks',2500,'Available']]),
  orders: rows('O', 'item qty table date status', [['Jollof rice and chicken',2,'T4',day(0),'Preparing'],['Chapman',3,'T2',day(0),'New']]),
  tables: rows('T', 'name table date time people status', [['Funke Adeyemi','T6',day(0),'19:30',4,'Booked']]),
  requests: rows('RS', 'room guest category details time staff status', [['301','Adebayo Ogunleye','Towels','Two extra towels','09:15','Blessing Eze','Assigned']]),
  housekeeping: rows('H', 'room task staff priority date status', [['202','Checkout cleaning','Blessing Eze','High',day(0),'In Progress']]),
  maintenance: rows('MT', 'room issue staff priority date status', [['102','AC servicing','Tunde Bello','Normal',day(0),'Assigned']]),
  staff: rows('S', 'name job department phone shift status', [['Blessing Eze','Room attendant','Housekeeping','0807 000 0011','Morning','Active'],['Tunde Bello','Technician','Maintenance','0808 000 0012','Morning','Active'],['Ngozi Nwosu','Receptionist','Front Office','0809 000 0013','Afternoon','Active']]),
  inventory: rows('I', 'name category qty min cost supplier', [['Bath towels','Linens',14,20,4500,'Ibadan Linen Supply'],['Rice (50kg)','Food',8,3,78000,'Bodija Foods'],['Toilet rolls','Toiletries',40,50,300,'CleanCo']]),
  expenses: rows('E', 'name category amount date', [['Diesel','Utilities',85000,day(-1)],['Cleaning materials','Supplies',22000,day(-3)]]),
  invoices: rows('INV', 'guest details amount date status', [['Ibrahim Musa','3 nights, Room 101',105000,day(-1),'Unpaid']]),
  users: rows('U', 'name email role', [['Demo Admin','admin@example.com','Admin']]),
  logs: [], settings: { name: 'Grand Framma Hotel', city: 'Ibadan, Nigeria', phone: '0800 000 0000', policy: 'Check-in 2pm, check-out 12 noon' }
})
