"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Calendar,
  Search,
  RefreshCw,
  Phone,
  Mail,
  MessageSquare,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  Eye,
  Trash2,
} from "lucide-react";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch("/api/admin/bookings");
      const data = await res.json();
      if (Array.isArray(data)) {
        setBookings(data);
      }
    } catch (e) {
      console.error("Failed to fetch bookings:", e);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateBookingStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
        if (selectedBooking && selectedBooking.id === id) {
          setSelectedBooking((prev: any) => ({ ...prev, status: newStatus }));
        }
      }
    } catch (e) {
      console.error("Failed to update booking status:", e);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this booking?")) return;
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        if (selectedBooking && selectedBooking.id === id) {
          setIsDetailsOpen(false);
          setSelectedBooking(null);
        }
      }
    } catch (e) {
      console.error("Failed to delete booking:", e);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus =
      bookingStatusFilter === "ALL" || b.status === bookingStatusFilter;
    const searchLower = bookingSearch.trim().toLowerCase();
    const matchesSearch =
      !searchLower ||
      (b.bookingRef || "").toLowerCase().includes(searchLower) ||
      (b.customerName || "").toLowerCase().includes(searchLower) ||
      (b.customerEmail || "").toLowerCase().includes(searchLower) ||
      (b.customerPhone || "").toLowerCase().includes(searchLower) ||
      (b.packageName || "").toLowerCase().includes(searchLower) ||
      (b.country || "").toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  const totalBookingsCount = bookings.length;
  const pendingBookingsCount = bookings.filter((b) => b.status === "PENDING").length;
  const confirmedBookingsCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const totalEstimatedRevenue = bookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bookings & Inquiries</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-sky-50/90 border border-sky-200 shadow-xs py-0">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-sky-800 uppercase tracking-wider">
                Total Inquiries
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {totalBookingsCount}
              </p>
            </div>
            <div className="p-3 bg-sky-100 text-sky-700 rounded-xl">
              <Calendar size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50/90 border border-amber-200 shadow-xs py-0">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                Pending Review
              </p>
              <p className="text-2xl font-bold text-amber-950 mt-1">
                {pendingBookingsCount}
              </p>
            </div>
            <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
              <Clock size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/90 border border-emerald-200 shadow-xs py-0">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                Confirmed Tours
              </p>
              <p className="text-2xl font-bold text-emerald-950 mt-1">
                {confirmedBookingsCount}
              </p>
            </div>
            <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
              <CheckCircle2 size={22} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-violet-50/90 border border-violet-200 shadow-xs py-0">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-violet-800 uppercase tracking-wider">
                Est. Total Value
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ${totalEstimatedRevenue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-violet-100 text-violet-700 rounded-xl">
              <DollarSign size={22} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Bookings Management Card */}
      <Card>
        <CardHeader className="pb-4 border-b">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold text-gray-900">
                Tour Inquiries & Bookings
              </CardTitle>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchBookings}
              disabled={bookingsLoading}
              className="flex items-center gap-2 self-start md:self-auto cursor-pointer"
            >
              <RefreshCw
                size={15}
                className={bookingsLoading ? "animate-spin" : ""}
              />
              <span>{bookingsLoading ? "Refreshing..." : "Refresh"}</span>
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <Input
                placeholder="Search ref, customer, email, phone, package, country..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="pl-9 bg-white"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                value={bookingStatusFilter}
                onValueChange={setBookingStatusFilter}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses ({totalBookingsCount})</SelectItem>
                  <SelectItem value="PENDING">Pending ({pendingBookingsCount})</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed ({confirmedBookingsCount})</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {bookingsLoading && bookings.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
              <p className="text-sm font-medium">Loading bookings...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="py-16 text-center text-gray-500 px-4">
              <Calendar className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <h3 className="text-base font-semibold text-gray-800">
                No bookings found
              </h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1">
                {bookingSearch || bookingStatusFilter !== "ALL"
                  ? "No bookings match your current search or filter criteria."
                  : "No tour bookings or inquiries have been received yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50/80 border-b text-xs uppercase font-semibold text-gray-500 tracking-wider">
                    <th className="px-4 py-3">Reference / Date</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Tour Package</th>
                    <th className="px-4 py-3">Travelers & Dates</th>
                    <th className="px-4 py-3">Total Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredBookings.map((b) => {
                    const cleanPhone = (b.customerPhone || "").replace(/[^0-9]/g, "");
                    const waText = encodeURIComponent(
                      `Hello ${b.customerName}, thank you for contacting Fly To Lanka Tours regarding your inquiry (${b.bookingRef || "Tour"}). We'd love to help you plan your trip!`
                    );

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <div className="font-mono font-bold text-primary text-xs bg-primary/5 px-2 py-0.5 rounded inline-block">
                            {b.bookingRef || `FTL-${b.id.slice(-6).toUpperCase()}`}
                          </div>
                          <div className="text-[11px] text-gray-500 mt-1">
                            {new Date(b.createdAt).toLocaleDateString()}
                          </div>
                        </td>

                        <td className="px-4 py-3 align-top">
                          <div className="font-semibold text-gray-900">{b.customerName}</div>
                          <div className="text-xs text-gray-600 truncate max-w-[200px]">
                            <a
                              href={`mailto:${b.customerEmail}`}
                              className="hover:text-primary hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <Mail size={12} className="shrink-0 text-gray-400" />
                              <span>{b.customerEmail}</span>
                            </a>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <a
                              href={`tel:${b.customerPhone}`}
                              className="text-xs text-gray-700 hover:text-primary flex items-center gap-1"
                            >
                              <Phone size={12} className="shrink-0 text-gray-400" />
                              <span>{b.customerPhone}</span>
                            </a>
                            {cleanPhone && (
                              <a
                                href={`https://wa.me/${cleanPhone}?text=${waText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-[10px] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-1.5 py-0.5 rounded font-medium border border-emerald-200 transition-colors"
                              >
                                WhatsApp
                              </a>
                            )}
                          </div>
                          {b.country && (
                            <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                              <MapPin size={11} className="text-gray-400" />
                              <span>{b.country}</span>
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 align-top">
                          <div className="font-medium text-gray-900 max-w-[220px]">
                            {b.packageName}
                          </div>
                          {b.specialNotes && (
                            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded p-1.5 mt-1 max-w-[220px] line-clamp-2">
                              <strong>Note:</strong> {b.specialNotes}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 align-top text-xs text-gray-700 whitespace-nowrap">
                          <div>
                            <strong>Arrival:</strong> {b.arrivalDate || "Not set"}
                          </div>
                          {b.departureDate && (
                            <div>
                              <strong>Depart:</strong> {b.departureDate}
                            </div>
                          )}
                          <div className="text-gray-500 mt-1">
                            {b.adults} Adults
                            {b.children > 0 && `, ${b.children} Kids`}
                            {b.infants > 0 && `, ${b.infants} Inf`}
                          </div>
                        </td>

                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <div className="font-bold text-gray-900 text-sm">
                            {b.totalPrice ? `$${Number(b.totalPrice).toFixed(0)}` : "—"}
                          </div>
                          {b.adultTotal && (
                            <div className="text-[11px] text-gray-500">
                              ${b.adultTotal} adults
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <Select
                            value={b.status || "PENDING"}
                            onValueChange={(val) => handleUpdateBookingStatus(b.id, val)}
                          >
                            <SelectTrigger
                              className={`h-8 text-xs font-semibold rounded-full border px-2.5 ${
                                b.status === "CONFIRMED"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                  : b.status === "CANCELLED"
                                  ? "bg-red-50 text-red-800 border-red-300"
                                  : "bg-amber-50 text-amber-800 border-amber-300"
                              }`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDING">● Pending</SelectItem>
                              <SelectItem value="CONFIRMED">● Confirmed</SelectItem>
                              <SelectItem value="CANCELLED">● Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>

                        <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedBooking(b);
                                setIsDetailsOpen(true);
                              }}
                              className="h-8 px-2.5 text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Eye size={13} />
                              <span>View</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteBooking(b.id)}
                              className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              title="Delete booking"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Booking Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedBooking && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <span>Booking Details</span>
                      <span className="font-mono text-sm bg-primary/10 text-primary px-2.5 py-0.5 rounded">
                        {selectedBooking.bookingRef || `FTL-${selectedBooking.id.slice(-6).toUpperCase()}`}
                      </span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-gray-500 mt-1">
                      Received on {new Date(selectedBooking.createdAt).toLocaleString()}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs uppercase font-semibold text-gray-500 tracking-wider mb-2">
                    Customer Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 block text-xs">Name:</span>
                      <span className="font-bold text-gray-900">{selectedBooking.customerName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Country:</span>
                      <span className="font-medium text-gray-900">{selectedBooking.country || "Not specified"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Email:</span>
                      <a href={`mailto:${selectedBooking.customerEmail}`} className="text-primary hover:underline font-medium">
                        {selectedBooking.customerEmail}
                      </a>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Phone / WhatsApp:</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <a href={`tel:${selectedBooking.customerPhone}`} className="font-medium text-gray-900 hover:text-primary">
                          {selectedBooking.customerPhone}
                        </a>
                        {selectedBooking.customerPhone && (
                          <a
                            href={`https://wa.me/${selectedBooking.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                              `Hello ${selectedBooking.customerName}, thank you for your Fly To Lanka Tours inquiry (${selectedBooking.bookingRef}). We are ready to assist you!`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs bg-emerald-600 text-white hover:bg-emerald-700 px-2 py-0.5 rounded font-medium transition-colors"
                          >
                            Chat on WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <h4 className="text-xs uppercase font-semibold text-gray-500 tracking-wider mb-2">
                    Tour & Travel Schedule
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="sm:col-span-2">
                      <span className="text-gray-500 block text-xs">Package Selected:</span>
                      <span className="font-bold text-gray-900 text-base">{selectedBooking.packageName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Arrival Date:</span>
                      <span className="font-medium text-gray-800">{selectedBooking.arrivalDate || "Not set"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Departure Date:</span>
                      <span className="font-medium text-gray-800">{selectedBooking.departureDate || "Not set"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Travelers Breakdown:</span>
                      <span className="font-medium text-gray-800">
                        {selectedBooking.adults} Adults, {selectedBooking.children || 0} Children, {selectedBooking.infants || 0} Infants
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-xs">Account Status:</span>
                      <span className="text-xs text-gray-700 font-medium">
                        {selectedBooking.clerkUserId ? "Registered Member" : "Guest Inquiry"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                  <h4 className="text-xs uppercase font-semibold text-amber-800 tracking-wider mb-2">
                    Pricing Breakdown
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                    <div>
                      <span className="text-xs text-gray-500 block">Adults:</span>
                      <span className="font-semibold text-gray-800">${selectedBooking.adultTotal || 0}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 block">Children:</span>
                      <span className="font-semibold text-gray-800">${selectedBooking.kidTotal || 0}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 block">Infants:</span>
                      <span className="font-semibold text-gray-800">${selectedBooking.infantTotal || 0}</span>
                    </div>
                    <div>
                      <span className="text-xs text-amber-900 font-bold block">Total Est.:</span>
                      <span className="font-bold text-lg text-primary">${selectedBooking.totalPrice || 0}</span>
                    </div>
                  </div>
                </div>

                {selectedBooking.specialNotes && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs uppercase font-semibold text-gray-500 tracking-wider mb-1 flex items-center gap-1.5">
                      <MessageSquare size={14} className="text-primary" />
                      Special Requests / Customer Notes
                    </h4>
                    <p className="text-sm text-gray-800 whitespace-pre-wrap italic mt-1 bg-white p-3 rounded-lg border border-slate-100">
                      "{selectedBooking.specialNotes}"
                    </p>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-xs font-semibold text-gray-600">Booking Status:</span>
                    <Select
                      value={selectedBooking.status || "PENDING"}
                      onValueChange={(val) => handleUpdateBookingStatus(selectedBooking.id, val)}
                    >
                      <SelectTrigger className="w-40 h-9 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">● Pending</SelectItem>
                        <SelectItem value="CONFIRMED">● Confirmed</SelectItem>
                        <SelectItem value="CANCELLED">● Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteBooking(selectedBooking.id)}>
                      Delete Booking
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setIsDetailsOpen(false)}>
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
