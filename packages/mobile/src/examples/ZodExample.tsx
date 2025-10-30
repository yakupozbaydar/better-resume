import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { GenerationRequestSchema } from "@hexa-ai/shared";
import { apiService } from "@/services/api";

export const ZodExample = () => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("minimalist");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Validate with Zod schema
      const validationResult = GenerationRequestSchema.safeParse({
        prompt,
        style,
      });

      if (!validationResult.success) {
        setError(validationResult.error.errors[0]?.message || "Invalid input");
        return;
      }

      // Call API with valid data
      const response = await apiService.generateLogo(validationResult.data);
      setResult(`Success! Generation ID: ${response.generationId}`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unknown error occurred",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel="Text input field"
        style={styles.input}
        value={prompt}
        onChangeText={setPrompt}
        placeholder="Enter logo prompt"
      />

      <TextInput
        accessibilityLabel="Text input field"
        style={styles.input}
        value={style}
        onChangeText={setStyle}
        placeholder="Enter style"
      />

      {error && <Text style={styles.error}>{error}</Text>}
      {result && <Text style={styles.success}>{result}</Text>}

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.button}
        onPress={handleGenerate}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Generating..." : "Generate Logo"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#007BFF",
    padding: 12,
    borderRadius: 4,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  error: {
    color: "red",
    marginBottom: 12,
  },
  success: {
    color: "green",
    marginBottom: 12,
  },
});
