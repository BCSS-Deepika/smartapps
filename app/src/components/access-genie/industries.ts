import type { IconName } from '@/components/ui/Icon.astro';

export const families = [
  { name: 'Public safety & governance', icon: 'shield' },
  { name: 'Retail & consumer services', icon: 'chart' },
  { name: 'Industry & critical infrastructure', icon: 'cpu' },
  { name: 'Mobility & supply chain', icon: 'network' },
  { name: 'Healthcare & finance', icon: 'landmark' },
  { name: 'Campuses & communities', icon: 'building' },
  { name: 'Agriculture & environment', icon: 'globe' },
] as const satisfies readonly { name: string; icon: IconName }[];

interface Industry {
  icon: IconName;
  family: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  example: string;
  uses: string[];
  scope?: string;
}

export const industries: Industry[] = [
  {
    icon: 'shield', family: 0, name: 'Law enforcement & public safety',
    example: 'An officer reviewing a reported vehicle sighting can compare the plate read with the original recording and attach the clip to a case.',
    uses: ['Search recorded video by time, vehicle or event and preserve the evidence trail.', 'Review suspected traffic violations before issuing an electronic notice.', 'Monitor crowd density and coordinate responses through a command centre.'],
    scope: 'Authorised teams can connect digital forensics, geospatial analysis, narcotics intelligence, FIR preparation, statement transcription and citizen helplines. Each integration has its own permissions.',
  },
  {
    icon: 'landmark', family: 0, name: 'Smart cities & government',
    example: 'When traffic backs up after a storm, a city operator can compare road footage with environmental sensor readings before dispatching a crew.',
    uses: ['Coordinate traffic signals, parking and public infrastructure alerts.', 'Monitor municipal assets and entry to government buildings.', 'Route citizen requests and disaster response tasks to the responsible department.'],
  },
  {
    icon: 'radio', family: 0, name: 'Defence & strategic facilities',
    example: 'A control room could check a perimeter alert against authorised vehicle and entry records while keeping the review on site.',
    uses: ['Verify entry permissions at secure gates.', 'Review restricted-zone activity and anomalies with the command centre.', 'Limit access by role and retain an audit trail on local infrastructure.'],
    scope: 'Specialised application. The agency must confirm the security architecture and operational scope.',
  },
  {
    icon: 'chart', family: 1, name: 'Retail & jewellery',
    example: 'A store manager can see where queues are growing, compare waiting times across counters and assign another colleague to help.',
    uses: ['Compare footfall, dwell time, repeat visits and display engagement across stores.', 'Check vault access, unusual movement and potential stock loss against video.', 'Review staffing, opening times and closing procedures across branches.'],
    scope: 'A security deployment can cover selected cameras only. Customer analytics and sales reporting require separate scoping.',
  },
  {
    icon: 'building', family: 1, name: 'Hospitality & food services',
    example: 'A restaurant supervisor can review a refrigerator door alert and ask the kitchen team to check the stored food.',
    uses: ['Track table use, queues and service times.', 'Check hygiene procedures, protective clothing, spills and smoke alerts.', 'Verify dispatches, cash-counter activity and opening routines across outlets.'],
  },
  {
    icon: 'bell', family: 1, name: 'Wellness & spa operations',
    example: 'A reception lead could compare arrivals with waiting times to adjust front desk staffing.',
    uses: ['Check cleaning rounds and opening procedures.', 'Review missing stock, payment counter activity and camera outages.', 'Route water leaks and smoke alerts to the facilities team.'],
    scope: 'Proposed pilot. Limit monitoring to appropriate common and operational areas. Private treatment spaces are excluded.',
  },
  {
    icon: 'cpu', family: 2, name: 'Manufacturing & industrial safety',
    example: 'When a worker enters a machine area without the required protective equipment, a supervisor can review the clip and request a safety check.',
    uses: ['Check helmets, gloves, masks and safety jackets by zone.', 'Flag possible falls, smoke, tailgating and entry into hazardous areas.', 'Track materials at loading bays, camera tampering and safety checks across plants.'],
    scope: 'Confirm camera angles and test detection conditions on representative production lines before rollout.',
  },
  {
    icon: 'database', family: 2, name: 'Data centres & critical infrastructure',
    example: 'If two people enter a server room on one access event, the security team can review the door log alongside video of the entry.',
    uses: ['Verify staff access and detect tailgating at secure doors.', 'Correlate thermal readings with equipment, smoke and perimeter alerts.', 'Review camera availability and export an access history for audits.'],
    scope: 'Thermal monitoring needs compatible sensors. Sensitive footage can be processed on site.',
  },
  {
    icon: 'network', family: 2, name: 'Energy, utilities, oil & gas',
    example: 'At a substation, an operator can check a temperature alert against the equipment view before sending a maintenance team.',
    uses: ['Watch perimeters and high-risk work zones.', 'Combine thermal readings, smoke alerts and protective equipment checks.', 'Coordinate site responses across plants, refineries and utility networks.'],
  },
  {
    icon: 'globe', family: 3, name: 'Airports, railways & transportation',
    example: 'A terminal supervisor can compare queue density across entrances and send staff to the busiest checkpoint.',
    uses: ['Count passengers, monitor platforms and flag unattended baggage.', 'Review wrong-way movement and restricted perimeter crossings.', 'Link number plates, parking records and vehicle breakdown alerts to a control room.'],
    scope: 'Airport and rail examples include proofs of concept. Site coverage depends on the agreed trial.',
  },
  {
    icon: 'layers', family: 3, name: 'Warehousing, logistics & ports',
    example: 'A warehouse operator can match a truck’s plate to its weighbridge ticket, then check the loading count before release.',
    uses: ['Record gross, tare and net weights alongside entry and exit times.', 'Compare visual bag counts with stock records and review smart-lock events.', 'Track temperature, humidity and gas readings. Coordinate drivers, labour and deliveries with BluGo.'],
    scope: 'Proposed workflow. FASTag, VAHAN and SARATHI checks require authorised integrations. Validate bag counts and pest detection in a site pilot.',
  },
  {
    icon: 'workflow', family: 3, name: 'Automotive & dealerships',
    example: 'A service adviser could match a vehicle arriving at the gate to its workshop record and confirm handover at collection.',
    uses: ['Measure showroom visits and customer waiting times.', 'Review vehicle movements in yards and inventory areas.', 'Check workshop safety and protective equipment in service bays.'],
    scope: 'Potential application. Confirm the dealership systems and handover process first.',
  },
  {
    icon: 'building', family: 4, name: 'Healthcare & hospitals',
    example: 'A hospital facilities team can see when a waiting area fills up and direct visitors to another reception desk.',
    uses: ['Monitor authorised access to restricted wards and equipment rooms.', 'Review possible falls in approved common areas and coordinate assistance.', 'Track ambulance access, parking and equipment movement.'],
    scope: 'Use strict privacy controls. Exclude sensitive patient care areas and restrict footage to authorised reviewers.',
  },
  {
    icon: 'landmark', family: 4, name: 'Banking, financial services & insurance',
    example: 'A branch manager can check a vault entry against its access record. An authorised investigator can separately review related transactions through BluFlow.',
    uses: ['Review cash desks, lockers, ATM areas and restricted entry.', 'Compare branch queues and visitor volumes.', 'Use BluFlow to trace fund flows, account relationships and transaction anomalies from statements.'],
  },
  {
    icon: 'book', family: 5, name: 'Education & large campuses',
    example: 'During a campus event, staff can monitor gate traffic, check visitor permissions and open an additional entrance when a queue builds.',
    uses: ['Manage campus gates, perimeter alerts and restricted buildings.', 'Review vandalism and coordinate emergency communication.', 'Monitor campus transport and passenger movement.'],
    scope: 'Access Genie covers campus safety and operations. EduGenie handles learning and institutional records through a separate platform.',
  },
  {
    icon: 'shield', family: 5, name: 'Gated communities & residential estates',
    example: 'A gate attendant can verify a delivery vehicle against the resident’s visitor approval and log its departure.',
    uses: ['Register guests, service providers and resident vehicles.', 'Connect number plate readers and RFID passes to gates and parking.', 'Review common-area incidents and perimeter alerts across properties.'],
  },
  {
    icon: 'landmark', family: 5, name: 'Temples & public gatherings',
    example: 'When a queue grows near an entrance, event staff can check crowd density and redirect visitors to an open lane.',
    uses: ['Estimate footfall, waiting time and crowd surges.', 'Coordinate restricted access, parking and emergency teams.', 'Support authorised missing-person searches and review possible falls.'],
    scope: 'Proposed for large gatherings. The organiser sets crowd thresholds, escalation procedures and staffing for each venue.',
  },
  {
    icon: 'bell', family: 5, name: 'Amusement parks & recreation',
    example: 'Park operators can compare entry counts with attraction capacity and send a steward to a crowded ride entrance.',
    uses: ['Monitor attraction areas, queues and perimeter crossings.', 'Review possible falls, unattended objects and missing-child reports.', 'Coordinate parking and vehicle entry with the security desk.'],
    scope: 'Proposed application. Validate analytics on selected camera feeds before expanding coverage.',
  },
  {
    icon: 'building', family: 5, name: 'Corporate offices & commercial facilities',
    example: 'Facilities staff can compare meeting-space occupancy with bookings and direct visitors to available rooms.',
    uses: ['Coordinate employee passes, guest check-in and parking.', 'Check restricted office access and asset movement.', 'Track site occupancy, staff safety and emergency response across locations.'],
  },
  {
    icon: 'globe', family: 6, name: 'Aquaculture & hatcheries',
    example: 'If dissolved oxygen drops in a tank, a technician could compare water readings with pump activity and inspect the equipment.',
    uses: ['Connect temperature and dissolved oxygen sensors.', 'Review feeding schedules, pump status and environmental changes.', 'Bring readings from multiple ponds into a hatchery dashboard.'],
    scope: 'Potential applications for this sector. Confirm sensors and validate video analytics, access controls and automation in a pilot.',
  },
];
