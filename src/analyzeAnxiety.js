// analyzeAnxiety.js - No API key needed, runs 100% in browser

const anxietyKeywords = {
  high: {
    words: [
      'terrified', 'panic', 'hopeless', 'breakdown', 'cant breathe',
      "can't breathe", 'shaking', 'nauseous', 'vomit', 'fail',
      'worthless', 'disaster', 'nightmare', 'crying', 'scream',
      'blank mind', 'mind goes blank', "can't sleep", 'cant sleep',
      'no point', 'give up', 'hate myself', 'so scared', 'dying',
      'heart racing', 'chest tight', 'paralyzed', 'doomed', 'helpless'
    ],
    weight: 3
  },
  moderate: {
    words: [
      'nervous', 'worried', 'anxious', 'stressed', 'pressure',
      'overwhelmed', 'doubt', 'unsure', 'difficult', 'hard',
      'struggling', 'confused', 'distracted', 'tired', 'exhausted',
      'procrastinating', 'behind', 'unprepared', 'not ready',
      'fear', 'scared', 'tense', 'uneasy', 'restless', 'uncomfortable'
    ],
    weight: 2
  },
  low: {
    words: [
      'okay', 'fine', 'manageable', 'little nervous', 'slight',
      'bit worried', 'mostly ready', 'prepared', 'studied',
      'calm', 'confident', 'ready', 'good', 'alright',
      'not too bad', 'handled', 'reviewed', 'practiced'
    ],
    weight: 1
  }
}

const negativeAmplifiers = [
  'very', 'extremely', 'so', 'really', 'completely',
  'totally', 'absolutely', 'deeply', 'terribly', 'overwhelmingly'
]

export function analyzeAnxiety(text) {
  const lower = text.toLowerCase()
  const words = lower.split(/\s+/)
  const wordCount = words.length

  let highScore = 0
  let moderateScore = 0
  let lowScore = 0
  const detectedKeywords = []

  // Check for amplifiers near keywords
  const hasAmplifier = negativeAmplifiers.some(amp => lower.includes(amp))
  const amplifierBoost = hasAmplifier ? 1.4 : 1.0

  // Score high anxiety keywords
  anxietyKeywords.high.words.forEach(keyword => {
    if (lower.includes(keyword)) {
      highScore += anxietyKeywords.high.weight * amplifierBoost
      detectedKeywords.push(keyword.split(' ')[0])
    }
  })

  // Score moderate anxiety keywords
  anxietyKeywords.moderate.words.forEach(keyword => {
    if (lower.includes(keyword)) {
      moderateScore += anxietyKeywords.moderate.weight * amplifierBoost
      detectedKeywords.push(keyword.split(' ')[0])
    }
  })

  // Score low anxiety keywords
  anxietyKeywords.low.words.forEach(keyword => {
    if (lower.includes(keyword)) {
      lowScore += anxietyKeywords.low.weight
      detectedKeywords.push(keyword.split(' ')[0])
    }
  })

  // Sentence length heuristic — longer = more anxious expression
  const sentenceLengthFactor = wordCount > 40 ? 1.2 : wordCount > 20 ? 1.1 : 1.0

  // Punctuation signals — multiple ! or ? = high anxiety
  const exclamations = (text.match(/!/g) || []).length
  const questions = (text.match(/\?/g) || []).length
  const punctuationBoost = exclamations + questions > 3 ? 1.3 : 1.0

  highScore *= sentenceLengthFactor * punctuationBoost
  moderateScore *= sentenceLengthFactor

  // Determine level
  let level, confidence, summary

  if (highScore >= 3 || (highScore > moderateScore && highScore > 2)) {
    level = 'high'
    confidence = Math.min(95, 60 + Math.round(highScore * 5))
    summary = 'Strong anxiety signals detected. Physical and emotional distress keywords found in your text.'
  } else if (moderateScore >= 3 || moderateScore > lowScore) {
    level = 'moderate'
    confidence = Math.min(90, 55 + Math.round(moderateScore * 4))
    summary = 'Moderate stress patterns detected. Some worry and pressure-related language found in your text.'
  } else {
    level = 'low'
    confidence = Math.min(88, 60 + Math.round(lowScore * 5))
    summary = 'Your text reflects a relatively calm and composed emotional state before the exam.'
  }

  // Unique keywords only, max 5
  const uniqueKeywords = [...new Set(detectedKeywords)].slice(0, 5)
  if (uniqueKeywords.length === 0) uniqueKeywords.push('exam', 'stress')

  return { level, confidence, keywords: uniqueKeywords, summary }
}
