"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, CreditCard, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type CheckoutStep = "validating" | "processing" | "confirming" | "success";

interface PaymentCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cardType: "VISA" | "MASTERCARD" | "AMEX";
  isDefault: boolean;
}

interface NequiCheckoutProps {
  total: number;
  itemCount: number;
  selectedCard: PaymentCard;
  onSuccess: () => Promise<void>;
  onCancel?: () => void;
}

const STEP_DURATION = 2000; // 2 segundos por paso

export function NequiCheckout({ total, itemCount, selectedCard, onSuccess, onCancel }: NequiCheckoutProps) {
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("validating");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progreso animado
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + 2;
      });
    }, 40);

    // Transición de pasos
    const stepTimer = setTimeout(() => {
      if (currentStep === "validating") {
        setProgress(0);
        setCurrentStep("processing");
      } else if (currentStep === "processing") {
        setProgress(0);
        setCurrentStep("confirming");
      } else if (currentStep === "confirming") {
        setProgress(100);
        setCurrentStep("success");
        setTimeout(async () => {
          await onSuccess();
        }, 1500);
      }
    }, STEP_DURATION);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(stepTimer);
    };
  }, [currentStep, onSuccess]);

  const stepConfig = {
    validating: {
      icon: ShieldCheck,
      title: "Validando información",
      description: "Verificando datos de la transacción",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    processing: {
      icon: CreditCard,
      title: "Procesando pago",
      description: "Conectando con entidad bancaria",
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    confirming: {
      icon: Loader2,
      title: "Confirmando orden",
      description: "Actualizando inventario y generando orden",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    success: {
      icon: CheckCircle2,
      title: "¡Pago exitoso!",
      description: "Tu orden ha sido procesada correctamente",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  };

  const config = stepConfig[currentStep];
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-red-900 via-red-700 to-red-900 p-4">
      {/* Background animated circles */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-red-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-white/5 rounded-full blur-3xl"
        />
      </div>

      {/* Main card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/40 p-8 shadow-2xl">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-2xl mb-4 shadow-lg"
            >
              <span className="text-3xl">💳</span>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Procesando tu compra
            </h2>
            <p className="text-gray-600 text-sm">
              {itemCount} {itemCount === 1 ? "producto" : "productos"} · ${total.toLocaleString("es-CO")}
            </p>
            
            {/* Card info display */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-gray-100 backdrop-blur-sm rounded-full border border-gray-200"
            >
              <CreditCard className="w-4 h-4 text-gray-700" />
              <span className="text-gray-900 text-sm font-mono">
                •••• {selectedCard.cardNumber.slice(-4)}
              </span>
              <span className="text-gray-600 text-xs">
                {selectedCard.cardType}
              </span>
            </motion.div>
          </div>

          {/* Animated Icon */}
          <div className="flex justify-center mb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: "spring", duration: 0.6 }}
                className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center",
                  config.bgColor
                )}
              >
                <Icon
                  className={cn(
                    "w-12 h-12",
                    config.color,
                    currentStep !== "success" && "animate-pulse"
                  )}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Step info */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center mb-8"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {config.title}
              </h3>
              <p className="text-gray-600 text-sm">{config.description}</p>
            </motion.div>
          </AnimatePresence>

          {/* Progress bar */}
          {currentStep !== "success" && (
            <div className="mb-6">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-red-500 to-red-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>Paso {currentStep === "validating" ? 1 : currentStep === "processing" ? 2 : 3} de 3</span>
                <span>{Math.round(progress)}%</span>
              </div>
            </div>
          )}

          {/* Security badges */}
          {currentStep === "success" ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex justify-center gap-2"
            >
              <div className="px-4 py-2 bg-green-100 border border-green-300 rounded-full">
                <p className="text-green-700 text-sm font-medium">
                  Orden confirmada
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="flex items-center justify-center gap-4 text-gray-500 text-xs">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Transacción segura</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full" />
              <span>Encriptación SSL</span>
            </div>
          )}

          {/* Cancel button (only in first step) */}
          {currentStep === "validating" && onCancel && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={onCancel}
              className="w-full mt-6 py-3 text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors"
            >
              Cancelar
            </motion.button>
          )}
        </div>

        {/* Success glow effect */}
        {currentStep === "success" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1.2 }}
            transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
            className="absolute inset-0 bg-green-500/20 rounded-3xl blur-3xl -z-10"
          />
        )}
      </motion.div>
    </div>
  );
}
