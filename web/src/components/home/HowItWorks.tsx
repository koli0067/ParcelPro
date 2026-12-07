
"use client";

import Link from "next/link";
import {
  ClipboardList,
  PackageCheck,
  Truck,
  House,
  ArrowRight,
  Check,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Book Your Parcel",
    description:
      "Create your parcel booking by providing sender, receiver, and delivery details.",
    color: "bg-blue-50 text-blue-700",
  },
  {
    number: "02",
    icon: PackageCheck,
    title: "Branch Processing",
    description:
      "Our branch operator receives your parcel and prepares it for transportation.",
    color: "bg-teal-50 text-teal-700",
  },
  {
    number: "03",
    icon: Truck,
    title: "On the Way",
    description:
      "Your parcel travels safely to the destination branch with status updates.",
    color: "bg-amber-50 text-amber-700",
  },
  {
    number: "04",
    icon: House,
    title: "Delivered",
    description:
      "Your parcel reaches the receiver safely. Track its journey until delivery.",
    color: "bg-emerald-50 text-emerald-700",
  },
];

const HowItWorks = () => {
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
      y: shouldReduceMotion ? 0 : 30,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: "easeOut" as const,
      },
    },
  };

  return (
    <section className="relative isolate overflow-hidden bg-slate-50 py-20 lg:py-24">
  {/* Background Effects */}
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
      duration: 12,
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
      duration: 14,
      repeat: Infinity,
      ease: "easeInOut",
    }}
    className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-100/40 blur-3xl"
  />

  <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">

        {/* Section Heading */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={containerVariants}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <motion.div variants={itemVariants}>
            <Badge
              variant="outline"
              className="mb-4 border-teal-200 bg-teal-50 px-4 py-1.5 text-teal-800"
            >
              How It Works
            </Badge>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl"
          >
            Shipping Made
            <span className="text-teal-700"> Simple</span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="mt-5 text-base leading-8 text-slate-600"
          >
            Sending parcels with ParcelPro is easy. Follow these
            four simple steps and let us handle the journey.
          </motion.p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Connecting Line */}
          <div className="absolute left-[12%] right-[12%] top-12 hidden border-t-2 border-dashed border-teal-200 lg:block" />

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -7 }
                }
                transition={{ duration: 0.25 }}
                className="relative z-10 h-full"
              >
                <Card className="group h-full rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-200/60">
                  <CardContent className="flex h-full flex-col items-center p-7 text-center">

                    {/* Step Number */}
                    <div className="relative mb-6">
                      <motion.div
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : { rotate: 8, scale: 1.08 }
                        }
                        className={`flex h-20 w-20 items-center justify-center rounded-2xl ${step.color}`}
                      >
                        <Icon className="h-9 w-9" />
                      </motion.div>

                      <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#172B4D] text-xs font-bold text-white">
                        {step.number}
                      </span>
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-bold text-[#172B4D]">
                      {step.title}
                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-7 text-slate-500">
                      {step.description}
                    </p>

                    {/* Completed Indicator */}
                    <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-teal-700">
                      <Check className="h-4 w-4" />
                      Simple & Secure
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#172B4D] px-7 py-8 sm:flex-row sm:px-10"
        >
          <div>
            <h3 className="text-xl font-bold text-white sm:text-2xl">
              Ready to Send Your Parcel?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Get started with a simple and reliable delivery experience.
            </p>
          </div>

          <Button
            className="h-12 shrink-0 gap-2 rounded-xl bg-teal-600 px-6 font-semibold text-white hover:bg-teal-700"
          >
            <Link href="/register">
              Book a Parcel
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>

      </div>   
    </section>
  );
};

export default HowItWorks;
