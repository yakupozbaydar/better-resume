import { Text, TouchableOpacity, View } from 'react-native'
import React from 'react'

export type Option = {
  icon: string;
  label: string;
  value: string;
};

export type Question = {
  question: string;
  description?: string;
  type: "option" | "datePicker";
  options: Option[];
};

type QuestionStepProps = {
  question: Question;
  onSelect: (option: Option) => void;
};

export const QuestionStep = ({ question, onSelect }: QuestionStepProps) => {

  const renderOptions = () => {
    return question.options.map((option) => (
      <TouchableOpacity key={option.value} onPress={() => onSelect(option)} className='flex-row items-center gap-2 bg-gray/30 justify-center p-4 w-full mt-4'>
        <Text className='text-lg font-bold text-black'>{option.label}</Text>
      </TouchableOpacity>
    ));
  };

  const renderQuestion = () => {
    if (question.type === "option") {
      return renderOptions();
    }
    return null;
  };

  return (
    <View className='flex-1'>
      <Text className='text-2xl font-bold text-black'>{question.question}</Text>
      {question.description ? (
        <Text className='text-sm text-gray-500'>{question.description}</Text>
      ) : null}
      <View className='flex-1 items-center justify-center'>
        {renderQuestion()}
      </View>
    </View>
  )
};