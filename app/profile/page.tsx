"use client";

import { useAuth } from "@/modules/auth/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  User,
  CreditCard,
  Package,
  Shield,
  Plus,
  Trash2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface PaymentCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cardType: "VISA" | "MASTERCARD" | "AMEX";
  isDefault: boolean;
}

export default function ProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [cards, setCards] = useState<PaymentCard[]>([]);
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardHolder: "",
    expiryDate: "",
    cvv: "",
  });

  // Cargar tarjetas del localStorage cuando cambia el usuario
  useEffect(() => {
    const loadCards = () => {
      if (user) {
        const savedCards = localStorage.getItem(`cards_${user.id}`);
        if (savedCards) {
          try {
            const parsedCards = JSON.parse(savedCards);
            setCards(parsedCards);
          } catch (error) {
            console.error("Error loading cards:", error);
          }
        }
      }
    };
    
    loadCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Guardar tarjetas en localStorage
  const saveCards = (newCards: PaymentCard[]) => {
    if (user) {
      localStorage.setItem(`cards_${user.id}`, JSON.stringify(newCards));
      setCards(newCards);
    }
  };

  const detectCardType = (number: string): "VISA" | "MASTERCARD" | "AMEX" => {
    if (number.startsWith("4")) return "VISA";
    if (number.startsWith("5")) return "MASTERCARD";
    if (number.startsWith("3")) return "AMEX";
    return "VISA";
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(" ") : cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, "");
    if (value.length <= 16 && /^\d*$/.test(value)) {
      setFormData({ ...formData, cardNumber: value });
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length >= 2) {
      value = value.slice(0, 2) + "/" + value.slice(2, 4);
    }
    if (value.length <= 5) {
      setFormData({ ...formData, expiryDate: value });
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setFormData({ ...formData, cvv: value });
    }
  };

  const handleAddCard = () => {
    if (
      !formData.cardNumber ||
      !formData.cardHolder ||
      !formData.expiryDate ||
      !formData.cvv
    ) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    if (formData.cardNumber.length !== 16) {
      toast.error("Número de tarjeta inválido");
      return;
    }

    const newCard: PaymentCard = {
      id: Date.now().toString(),
      cardNumber: formData.cardNumber,
      cardHolder: formData.cardHolder.toUpperCase(),
      expiryDate: formData.expiryDate,
      cardType: detectCardType(formData.cardNumber),
      isDefault: cards.length === 0,
    };

    saveCards([...cards, newCard]);
    setFormData({ cardNumber: "", cardHolder: "", expiryDate: "", cvv: "" });
    setIsAddCardOpen(false);
    toast.success("Tarjeta agregada exitosamente");
  };

  const handleDeleteCard = (cardId: string) => {
    const updatedCards = cards.filter((c) => c.id !== cardId);
    if (updatedCards.length > 0 && cards.find((c) => c.id === cardId)?.isDefault) {
      updatedCards[0].isDefault = true;
    }
    saveCards(updatedCards);
    toast.success("Tarjeta eliminada");
  };

  const handleSetDefault = (cardId: string) => {
    const updatedCards = cards.map((c) => ({
      ...c,
      isDefault: c.id === cardId,
    }));
    saveCards(updatedCards);
    toast.success("Tarjeta predeterminada actualizada");
  };

  const maskCardNumber = (number: string) => {
    return "**** **** **** " + number.slice(-4);
  };

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Shield className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Acceso Restringido
        </h2>
        <p className="text-gray-600 mb-6">
          Debes iniciar sesión para acceder a tu perfil.
        </p>
        <Button onClick={() => router.push("/login")}>Iniciar Sesión</Button>
      </div>
    );
  }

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

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Mi Perfil</h1>
        <p className="text-lg text-gray-600">
          Gestiona tu información personal y métodos de pago
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <CardTitle>{user.name || "Usuario"}</CardTitle>
                  <CardDescription>{user.email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Rol</span>
                <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                  {user.role}
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Tarjetas</span>
                <Badge variant="outline">{cards.length}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push("/orders")}
              >
                <Package className="h-4 w-4 mr-2" />
                Mis Órdenes
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push("/products")}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Ir a Comprar
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Métodos de Pago</CardTitle>
                  <CardDescription>
                    Gestiona tus tarjetas de crédito y débito
                  </CardDescription>
                </div>
                <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-600 hover:bg-red-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Tarjeta
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Agregar Nueva Tarjeta</DialogTitle>
                      <DialogDescription>
                        Agrega una nueva tarjeta de crédito o débito
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="cardNumber">Número de Tarjeta</Label>
                        <Input
                          id="cardNumber"
                          placeholder="1234 5678 9012 3456"
                          value={formatCardNumber(formData.cardNumber)}
                          onChange={handleCardNumberChange}
                          maxLength={19}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cardHolder">Nombre del Titular</Label>
                        <Input
                          id="cardHolder"
                          placeholder="JUAN PÉREZ"
                          value={formData.cardHolder}
                          onChange={(e) =>
                            setFormData({ ...formData, cardHolder: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expiryDate">Fecha de Expiración</Label>
                          <Input
                            id="expiryDate"
                            placeholder="MM/AA"
                            value={formData.expiryDate}
                            onChange={handleExpiryChange}
                            maxLength={5}
                          />
                        </div>
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input
                            id="cvv"
                            placeholder="123"
                            type="password"
                            value={formData.cvv}
                            onChange={handleCvvChange}
                            maxLength={4}
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddCardOpen(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleAddCard} className="bg-red-600 hover:bg-red-700">
                        Agregar
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {cards.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 mb-4">No tienes tarjetas agregadas</p>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddCardOpen(true)}
                  >
                    Agregar tu primera tarjeta
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cards.map((card, index) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="overflow-hidden">
                        <div className={`h-2 bg-gradient-to-r ${
                          card.cardType === "VISA" 
                            ? "from-blue-500 to-blue-700"
                            : card.cardType === "MASTERCARD"
                            ? "from-orange-500 to-red-600"
                            : "from-gray-600 to-gray-800"
                        }`} />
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
                                    <Badge className="bg-green-600">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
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
                            <div className="flex gap-2">
                              {!card.isDefault && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleSetDefault(card.id)}
                                >
                                  Predeterminada
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteCard(card.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security Notice */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Tus datos están protegidos
                  </p>
                  <p className="text-sm text-blue-700">
                    Esta es una demo. Las tarjetas se guardan localmente en tu navegador.
                    En producción, los datos se encriptarían y almacenarían de forma segura.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
