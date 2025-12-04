"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard,
  CheckCircle2,
  Plus,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PaymentCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cardType: "VISA" | "MASTERCARD" | "AMEX";
  isDefault: boolean;
}

interface PaymentMethodSelectorProps {
  userId: string;
  total: number;
  itemCount: number;
  onSelectCard: (card: PaymentCard) => void;
  onCancel: () => void;
  onAddCard: () => void;
}

export function PaymentMethodSelector({
  userId,
  total,
  itemCount,
  onSelectCard,
  onCancel,
  onAddCard,
}: PaymentMethodSelectorProps) {
  const [cards] = useState<PaymentCard[]>(() => {
    if (typeof window === 'undefined') return [];
    const savedCards = localStorage.getItem(`cards_${userId}`);
    if (savedCards) {
      try {
        return JSON.parse(savedCards);
      } catch (error) {
        console.error("Error loading cards:", error);
        return [];
      }
    }
    return [];
  });
  
  const [selectedCardId, setSelectedCardId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const savedCards = localStorage.getItem(`cards_${userId}`);
    if (savedCards) {
      try {
        const parsedCards = JSON.parse(savedCards);
        const defaultCard = parsedCards.find((c: PaymentCard) => c.isDefault);
        return defaultCard?.id || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const handleProceed = () => {
    const selectedCard = cards.find((c) => c.id === selectedCardId);
    if (selectedCard) {
      onSelectCard(selectedCard);
    }
  };

  const maskCardNumber = (number: string) => {
    return "**** **** **** " + number.slice(-4);
  };

  const getCardIcon = (type: string) => {
    switch (type) {
      case "VISA":
        return "💳";
      case "MASTERCARD":
        return "💳";
      case "AMEX":
        return "💳";
      default:
        return "💳";
    }
  };

  const getCardColor = (type: string) => {
    switch (type) {
      case "VISA":
        return "from-blue-500 to-blue-700";
      case "MASTERCARD":
        return "from-orange-500 to-red-600";
      case "AMEX":
        return "from-gray-600 to-gray-800";
      default:
        return "from-gray-500 to-gray-700";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-2xl"
      >
        <Card>
          <CardHeader className="border-b bg-gradient-to-r from-red-600 to-red-700 text-white">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Método de Pago</CardTitle>
                <CardDescription className="text-red-100">
                  Selecciona cómo deseas pagar
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onCancel}
                className="text-white hover:bg-red-800"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {/* Resumen de compra */}
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total a pagar</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${total.toLocaleString("es-CO")}
                </p>
                <p className="text-xs text-gray-500">
                  {itemCount} {itemCount === 1 ? "producto" : "productos"}
                </p>
              </div>
              <ShieldCheck className="h-12 w-12 text-green-600" />
            </div>

            {/* Tarjetas */}
            {cards.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No tienes tarjetas guardadas
                </h3>
                <p className="text-gray-600 mb-6">
                  Agrega una tarjeta en tu perfil para continuar
                </p>
                <Button
                  onClick={onAddCard}
                  className="bg-red-600 hover:bg-red-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Tarjeta
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Selecciona tu tarjeta
                  </h3>

                  <AnimatePresence>
                    {cards.map((card, index) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => setSelectedCardId(card.id)}
                        className="cursor-pointer"
                      >
                        <Card
                          className={`overflow-hidden transition-all ${
                            selectedCardId === card.id
                              ? "ring-2 ring-red-600 shadow-lg"
                              : "hover:shadow-md"
                          }`}
                        >
                          <div
                            className={`h-2 bg-gradient-to-r ${getCardColor(
                              card.cardType
                            )}`}
                          />
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="text-3xl">
                                  {getCardIcon(card.cardType)}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="font-mono text-lg font-semibold">
                                      {maskCardNumber(card.cardNumber)}
                                    </p>
                                    {card.isDefault && (
                                      <Badge className="bg-green-600 text-xs">
                                        Predeterminada
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600">
                                    {card.cardHolder} • Vence {card.expiryDate}
                                  </p>
                                  <Badge variant="outline" className="text-xs mt-1">
                                    {card.cardType}
                                  </Badge>
                                </div>
                              </div>
                              {selectedCardId === card.id && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring" }}
                                >
                                  <CheckCircle2 className="h-6 w-6 text-red-600" />
                                </motion.div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={onAddCard}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Nueva Tarjeta
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    disabled={!selectedCardId}
                    onClick={handleProceed}
                  >
                    Continuar con el Pago
                  </Button>
                </div>
              </>
            )}

            {/* Security notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <p className="text-sm text-blue-900">
                  Tu información está protegida con encriptación SSL de grado bancario
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
