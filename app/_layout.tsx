import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { GastosProvider } from "../context/GastosContext";

export default function Layout() {
  return (
    <GastosProvider>
      <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#4F46E5" }}>
        <Tabs.Screen name="start" options={{
          title: "Inicio",
          tabBarIcon: ({color,size}) => <Ionicons name="home-outline" size={size} color={color} />
        }}/>
        <Tabs.Screen name="balance" options={{
          title: "Balance",
          tabBarIcon: ({color,size}) => <Ionicons name="pie-chart-outline" size={size} color={color} />
        }}/>
        <Tabs.Screen name="receipts" options={{
          title: "Recibos",
          tabBarIcon: ({color,size}) => <Ionicons name="receipt-outline" size={size} color={color} />
        }}/>
        <Tabs.Screen name="report" options={{
          title: "Reporte",
          tabBarIcon: ({color,size}) => <Ionicons name="document-text-outline" size={size} color={color} />
        }}/>
      </Tabs>
    </GastosProvider>
  );
}
