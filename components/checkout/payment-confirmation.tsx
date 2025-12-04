"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Package, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PaymentConfirmationProps {
  total: number;
  itemCount: number;
  onContinue: () => void;
}

export function PaymentConfirmation({ total, itemCount, onContinue }: PaymentConfirmationProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
      >
        <Card className="max-w-md w-full p-8 text-center">
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6 mx-auto"
          >
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold text-gray-900 mb-2"
          >
            ¡Pago Confirmado!
          </motion.h2>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-gray-600 mb-6"
          >
            Tu orden ha sido procesada exitosamente
          </motion.p>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Package className="h-4 w-4" />
                <span>Productos</span>
              </div>
              <span className="font-semibold text-gray-900">
                {itemCount} {itemCount === 1 ? "artículo" : "artículos"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <FileText className="h-4 w-4" />
                <span>Total pagado</span>
              </div>
              <span className="font-semibold text-green-600">
                ${total.toLocaleString("es-CO")}
              </span>
            </div>
          </motion.div>

          {/* Benefits */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-2 mb-6 text-left"
          >
            <p className="text-sm text-gray-600 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Recibirás un comprobante por email</span>
            </p>
            <p className="text-sm text-gray-600 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Tu pedido será enviado en 2-5 días hábiles</span>
            </p>
            <p className="text-sm text-gray-600 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Puedes hacer seguimiento desde &quot;Mis Órdenes&quot;</span>
            </p>
          </motion.div>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Button
              size="lg"
              className="w-full bg-red-600 hover:bg-red-700"
              onClick={onContinue}
            >
              Ver mi orden
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </Card>
      </motion.div>
    </div>
  );
}
