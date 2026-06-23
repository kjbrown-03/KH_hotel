export function getStatusColor(status: string): string {
  switch (status) {
    case "confirmed":
      return "bg-green-500/20 text-green-400 border-green-500/50";
    case "pending":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
    case "cancelled":
      return "bg-red-500/20 text-red-400 border-red-500/50";
    case "completed":
      return "bg-blue-500/20 text-blue-400 border-blue-500/50";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case "paid":
      return "bg-green-500/20 text-green-400 border-green-500/50";
    case "pending":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
    case "refunded":
      return "bg-blue-500/20 text-blue-400 border-blue-500/50";
    default:
      return "bg-muted text-muted-foreground";
  }
}
