from pathlib import Path

path = Path("src/components/AppSidebar.tsx")
text = path.read_text()
text = text.replace(
    "  CalendarClock,\n  Package,\n  MessageSquareStar,\n  MessageCircle,\n  CreditCard,\n  LineChart,\n  Building2,\n  Settings,\n  Crown,",
    "  CalendarClock,\n  Package,\n  MessageSquare,\n  MessageCircle,\n  CreditCard,\n  LineChart,\n  Building2,\n  Settings,\n  Crown,"
)
text = text.replace("    icon: MessageSquareStar,", "    icon: MessageSquare,")
path.write_text(text)
