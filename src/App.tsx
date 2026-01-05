import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { appRoutes } from "@/config/routes";
import { StorefrontProvider } from "@/contexts/StorefrontContext";
import {
  StorefrontLayout,
  StorefrontHome,
  StorefrontCatalog,
  StorefrontProductDetails,
  StorefrontCart,
  StorefrontSignIn,
  StorefrontSignUp,
  StorefrontCheckout,
  StorefrontCheckoutSuccess,
  StorefrontProfile,
  StorefrontBookings,
  StorefrontBookingManagement,
} from "@/pages/store";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/store"
            element={
              <StorefrontProvider>
                <Outlet />
              </StorefrontProvider>
            }
          >
            <Route element={<StorefrontLayout />}>
              <Route index element={<StorefrontHome />} />
              <Route path="catalog" element={<StorefrontCatalog />} />
              <Route path="product/:id" element={<StorefrontProductDetails />} />
              <Route path="cart" element={<StorefrontCart />} />
              <Route path="bookings" element={<StorefrontBookings />} />
              <Route path="booking-management" element={<StorefrontBookingManagement />} />
              <Route path="profile" element={<StorefrontProfile />} />
              <Route path="checkout" element={<StorefrontCheckout />} />
              <Route path="checkout/success" element={<StorefrontCheckoutSuccess />} />
            </Route>
            <Route path="sign-in/*" element={<StorefrontSignIn />} />
            <Route path="sign-up/*" element={<StorefrontSignUp />} />
          </Route>
          <Route path="/" element={<Layout />}>
            {appRoutes.map((route) => {
              const Component = route.component;
              if (route.href === "/") {
                return <Route key={route.href} index element={<Component />} />;
              }

              return (
                <Route
                  key={route.href}
                  path={route.href.replace(/^\//, "")}
                  element={<Component />}
                />
              );
            })}
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
