import SvgIcon from "@mui/material/SvgIcon";

const icon = (children) => {
  const Icon = (props) => <SvgIcon {...props}>{children}</SvgIcon>;
  return Icon;
};

const Stroke = ({ children, ...props }) => (
  <g
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {children}
  </g>
);

export const AddRounded = icon(<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" />);
export const RemoveRounded = icon(<path d="M5 11h14v2H5z" />);
export const CheckRounded = icon(
  <path d="M9.2 16.4 5.8 13l-1.4 1.4 4.8 4.8 10-10-1.4-1.4z" />
);
export const CloseRounded = icon(
  <path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z" />
);
export const ArrowBackRounded = icon(
  <path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z" />
);
export const ArrowForwardRounded = icon(
  <path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" />
);
export const ArrowUpwardRounded = icon(
  <path d="M4 12l1.4 1.4L11 7.8V20h2V7.8l5.6 5.6L20 12l-8-8z" />
);
export const MenuRounded = icon(
  <Stroke>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Stroke>
);
export const SearchRounded = icon(
  <Stroke>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5.5 5.5" />
  </Stroke>
);
export const ShoppingBagOutlined = icon(
  <Stroke>
    <path d="M5.5 8h13l1 12h-15l1-12Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Stroke>
);
export const AddShoppingBagRounded = icon(
  <Stroke>
    <path d="M5.5 8h13l1 12h-15l1-12Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2M12 11v6M9 14h6" />
  </Stroke>
);
export const PersonOutlineRounded = icon(
  <Stroke>
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" />
  </Stroke>
);
export const PeopleAltOutlined = icon(
  <Stroke>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20c.4-3.7 2.5-5.7 6-5.7s5.6 2 6 5.7M16 5.4a3 3 0 0 1 0 5.8M17 14.5c2.2.5 3.6 2.2 4 5.5" />
  </Stroke>
);
export const GroupOutlined = icon(
  <Stroke>
    <circle cx="9" cy="8" r="3" />
    <circle cx="17" cy="9" r="2.3" />
    <path d="M3 20c.4-3.7 2.5-5.7 6-5.7s5.6 2 6 5.7M15.5 15.3c2.8.1 4.7 1.7 5.2 4.7" />
  </Stroke>
);
export const AdminPanelSettingsOutlined = icon(
  <Stroke>
    <path d="M12 3 4.5 6v5.2c0 4.5 3.1 8.2 7.5 9.8 4.4-1.6 7.5-5.3 7.5-9.8V6L12 3Z" />
    <circle cx="12" cy="10" r="2" />
    <path d="M8.5 16c.8-1.8 2-2.5 3.5-2.5s2.7.7 3.5 2.5" />
  </Stroke>
);
export const LogoutRounded = icon(
  <Stroke>
    <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M14 8l4 4-4 4M18 12H9" />
  </Stroke>
);
export const BookOnlineOutlined = icon(
  <Stroke>
    <rect x="4" y="4" width="16" height="17" rx="2" />
    <path d="M8 4v17M11.5 12l1.8 1.8 3.2-3.6" />
  </Stroke>
);
export const ReceiptLongOutlined = icon(
  <Stroke>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </Stroke>
);
export const TableRestaurantOutlined = icon(
  <Stroke>
    <path d="M4 8h16M6 8l-1 12M18 8l1 12M8 8v4h8V8M9 12v4M15 12v4" />
  </Stroke>
);
export const EventSeatOutlined = icon(
  <Stroke>
    <path d="M6 10V5h12v5M5 10h14v6H5zM7 16v4M17 16v4M8 10v3h8v-3" />
  </Stroke>
);
export const RestaurantMenuRounded = icon(
  <Stroke>
    <path d="M7 3v7a2 2 0 0 0 4 0V3M9 3v18M16 3c-2 2-2 6 0 8v10M16 3c2 2 2 6 0 8" />
  </Stroke>
);
export const CalendarMonthOutlined = icon(
  <Stroke>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Stroke>
);
export const ScheduleOutlined = icon(
  <Stroke>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Stroke>
);
export const EventBusyOutlined = icon(
  <Stroke>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4M9 14l6 6M15 14l-6 6" />
  </Stroke>
);
export const CreditCardRounded = icon(
  <Stroke>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h4" />
  </Stroke>
);
export const LockOutlined = icon(
  <Stroke>
    <rect x="5" y="10" width="14" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    <circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none" />
  </Stroke>
);
export const VisibilityOutlined = icon(
  <Stroke>
    <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
    <circle cx="12" cy="12" r="2.5" />
  </Stroke>
);
export const VisibilityOffOutlined = icon(
  <Stroke>
    <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M4 4l16 16" />
  </Stroke>
);
export const CheckCircleRounded = icon(
  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5-5 1.4 1.4-6.4 6.4Z" />
);
export const CancelOutlined = icon(
  <Stroke>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </Stroke>
);
export const DeleteOutlineRounded = icon(
  <Stroke>
    <path d="M6 7h12l-1 13H7L6 7ZM9 7V4h6v3M4 7h16M10 11v6M14 11v6" />
  </Stroke>
);
export const EditOutlined = icon(
  <Stroke>
    <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />
  </Stroke>
);
export const UploadFileOutlined = icon(
  <Stroke>
    <path d="M6 3h8l4 4v14H6V3ZM14 3v4h4M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
  </Stroke>
);
export const DashboardOutlined = icon(
  <Stroke>
    <rect x="4" y="4" width="6" height="7" rx="1" />
    <rect x="14" y="4" width="6" height="4" rx="1" />
    <rect x="4" y="15" width="6" height="5" rx="1" />
    <rect x="14" y="12" width="6" height="8" rx="1" />
  </Stroke>
);
export const HomeOutlined = icon(
  <Stroke>
    <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" />
  </Stroke>
);
export const EmailOutlined = icon(
  <Stroke>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </Stroke>
);
export const EcoOutlined = icon(
  <Stroke>
    <path d="M5 19c8 1 14-4 14-14-9 0-14 5-14 14ZM5 19c3-5 6-8 10-10" />
  </Stroke>
);
export const LocalFireDepartmentOutlined = icon(
  <Stroke>
    <path d="M12 3c1 3-1 4-1 6 0 1 .8 2 2 2 1.5 0 2-1.5 2-3 2.5 2 4 4.4 4 7a7 7 0 0 1-14 0c0-4 2.5-7 7-12Z" />
    <path d="M12 15c1.5 1 2.5 2 2.5 3.5a2.5 2.5 0 0 1-5 0C9.5 17 10.5 16 12 15Z" />
  </Stroke>
);
export const WineBarOutlined = icon(
  <Stroke>
    <path d="M7 4h10l-1 5a4 4 0 0 1-3 3.7V19h3v1H8v-1h3v-6.3A4 4 0 0 1 8 9L7 4ZM8 8h8" />
  </Stroke>
);
export const ExploreOffOutlined = icon(
  <Stroke>
    <circle cx="12" cy="12" r="9" />
    <path d="m14.5 9.5-2 5-5 2 2-5 5-2ZM4 4l16 16" />
  </Stroke>
);
