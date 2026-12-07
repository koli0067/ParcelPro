
"use client";

import {
  ArrowRight,
  Package,
  Search,
  ShieldCheck,
  Truck,
  MapPin,
  Clock3,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const HeroSection = () => {
  const shouldReduceMotion = useReducedMotion();

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 25,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
        ease: "easeOut" as const,
      },
    },
  };

  return (
    <section className="relative isolate overflow-hidden bg-slate-50">

      {/* Animated Background */}
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, 25, 0],
                y: [0, 20, 0],
              }
        }
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl"
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, -20, 0],
                y: [0, -25, 0],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-100/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

        {/* Left Content */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div variants={itemVariants}>
            <Badge
              variant="outline"
              className="mb-7 gap-2 border-teal-200 bg-teal-50 px-4 py-2 text-teal-800"
            >
              <span className="h-2 w-2 rounded-full bg-teal-600" />
              Reliable Courier Service Across Bangladesh
            </Badge>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#172B4D] sm:text-5xl lg:text-6xl"
          >
            Your Parcels,
            <br />
            Our <span className="text-teal-700">Priority.</span>
            <br />
            Delivered with Care.
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg"
          >
            Send parcels anywhere in Bangladesh with confidence.
            Experience reliable delivery, secure handling, and
            easy parcel tracking with ParcelPro.
          </motion.p>

          {/* Tracking Form */}
          <motion.div
            variants={itemVariants}
            className="mt-9 max-w-xl"
          >
            <h3 className="mb-3 text-sm font-bold text-[#172B4D]">
              Track Your Parcel
            </h3>

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/50 transition-shadow duration-300 hover:shadow-xl sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <Input
                  type="text"
                  placeholder="Enter your tracking ID"
                  className="h-12 border-0 pl-12 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-teal-600"
                />
              </div>

              <Button
                type="button"
                className="h-12 gap-2 rounded-xl bg-teal-700 px-6 font-semibold text-white transition-all duration-300 hover:bg-teal-800 hover:shadow-lg hover:shadow-teal-700/20"
              >
                Track Now
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Enter your tracking number to check your parcel status.
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            variants={itemVariants}
            className="mt-9 flex flex-wrap gap-x-7 gap-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <ShieldCheck className="h-5 w-5 text-teal-700" />
              Secure Delivery
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Truck className="h-5 w-5 text-teal-700" />
              Nationwide Coverage
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Clock3 className="h-5 w-5 text-teal-700" />
              On-Time Service
            </div>
          </motion.div>
        </motion.div>

        {/* Right Content */}
        <motion.div
          initial={{
            opacity: 0,
            x: shouldReduceMotion ? 0 : 50,
            scale: shouldReduceMotion ? 1 : 0.96,
          }}
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
          }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.9,
            delay: shouldReduceMotion ? 0 : 0.3,
            ease: "easeOut",
          }}
          className="relative mx-auto w-full max-w-lg"
        >
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    y: [0, -10, 0],
                  }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative"
          >
            <div className="pointer-events-none absolute inset-8 rounded-full bg-teal-100/70 blur-3xl" />

            <Card className="relative rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/70 transition-shadow duration-500 hover:shadow-teal-100/70">

              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Live Parcel Overview
                  </p>

                  <CardTitle className="mt-2 text-2xl text-[#172B4D]">
                    Your Delivery
                  </CardTitle>
                </div>

                <div className="rounded-2xl bg-teal-50 p-4 text-teal-700">
                  <Package className="h-8 w-8" />
                </div>
              </CardHeader>

              <CardContent>

                {/* Tracking Number */}
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Tracking Number
                  </p>

                  <p className="mt-2 text-lg font-bold tracking-wide text-[#172B4D]">
                    PP-2026-001245
                  </p>
                </div>

                {/* Route */}
                <div className="my-8 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      FROM
                    </p>

                    <h3 className="mt-1 font-bold text-[#172B4D]">
                      Dhaka
                    </h3>
                  </div>

                  <div className="flex flex-1 items-center justify-center px-4">
                    <div className="h-px flex-1 border-t-2 border-dashed border-teal-300" />

                    <Truck className="mx-2 h-6 w-6 shrink-0 text-teal-700" />

                    <div className="h-px flex-1 border-t-2 border-dashed border-teal-300" />
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-400">
                      TO
                    </p>

                    <h3 className="mt-1 font-bold text-[#172B4D]">
                      Rangpur
                    </h3>
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-6">

                  {/* Step 1 */}
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                        <Package className="h-4 w-4" />
                      </span>

                      <span className="h-9 w-0.5 bg-teal-200" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[#172B4D]">
                          Parcel Picked Up
                        </p>

                        <Badge className="bg-teal-50 text-teal-700 hover:bg-teal-50">
                          Completed
                        </Badge>
                      </div>

                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                        <MapPin className="h-3 w-3" />
                        Dhaka Branch
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                        <Truck className="h-4 w-4" />
                      </span>

                      <span className="h-9 w-0.5 bg-slate-200" />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[#172B4D]">
                          In Transit
                        </p>

                        <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50">
                          Current
                        </Badge>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        Parcel is on its way
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white">
                      <MapPin className="h-4 w-4 text-slate-400" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-slate-400">
                        Out for Delivery
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Awaiting arrival
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Status */}
                <div className="mt-8 flex items-center justify-between rounded-xl bg-teal-50 px-5 py-4">
                  <span className="text-sm font-semibold text-teal-900">
                    Delivery Status
                  </span>

                  <Badge className="bg-teal-100 text-teal-800 hover:bg-teal-100">
                    In Transit
                  </Badge>
                </div>

              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
