const numericFields = [
  "streamLength",
  "wins",
  "losses",
  "earnings",
  "avgViewers",
  "peakViewers",
  "chatActivity",
  "followersGained",
  "moodBefore",
  "moodDuring",
  "moodAfter",
  "energyLevel",
  "frustrationLevel",
  "confidenceLevel",
  "overallRating",
];

export function normalizeStreamData(streamData) {
  const normalized = { ...streamData };

  numericFields.forEach((field) => {
    normalized[field] = Number(streamData[field]) || 0;
  });

  normalized.streamGoal = streamData.streamGoal || "";
  normalized.feelTags = Array.isArray(streamData.feelTags)
    ? streamData.feelTags
    : [];
  normalized.actionTags = Array.isArray(streamData.actionTags)
    ? streamData.actionTags
    : [];
  normalized.tags = Array.isArray(streamData.tags) ? streamData.tags : [];

  return normalized;
}

function average(list, accessor) {
  if (!list.length) return 0;
  return list.reduce((sum, item) => sum + accessor(item), 0) / list.length;
}

function round(value) {
  return Math.round(value * 10) / 10;
}

function percentDiff(current, baseline) {
  if (!baseline) return null;
  return Math.round(((current - baseline) / baseline) * 100);
}

function safeRate(numerator, denominator) {
  if (!denominator) return 0;
  return numerator / denominator;
}

function hasTag(stream, tag) {
  return (
    stream.feelTags?.includes(tag) ||
    stream.actionTags?.includes(tag) ||
    stream.tags?.includes(tag)
  );
}

function getTaggedStreams(streams, tag) {
  return streams.filter((stream) => hasTag(stream, tag));
}

function compareMetric(current, baseline, label, betterHigh = true) {
  if (!baseline) return null;

  const diff = percentDiff(current, baseline);

  if (diff === null) return null;

  const isBetter = betterHigh ? current > baseline : current < baseline;
  const isWorse = betterHigh ? current < baseline : current > baseline;

  if (isBetter) {
    return {
      kind: "strength",
      label,
      score: Math.abs(diff),
      diff,
    };
  }

  if (isWorse) {
    return {
      kind: "weakness",
      label,
      score: Math.abs(diff),
      diff,
    };
  }

  return null;
}

function pickTop(items, kind) {
  return items
    .filter((item) => item && item.kind === kind)
    .sort((a, b) => b.score - a.score)[0];
}

function buildGoalEvaluation(stream, baselines) {
  const {
    avgFollowersPerHour,
    avgChatPerViewer,
    avgEarningsPerHour,
    avgOverallRating,
  } = baselines;

  const followersPerHour = safeRate(stream.followersGained, stream.streamLength);
  const chatPerViewer = safeRate(stream.chatActivity, stream.avgViewers);
  const earningsPerHour = safeRate(stream.earnings, stream.streamLength);

  if (stream.streamGoal === "Growth") {
    if (followersPerHour > avgFollowersPerHour || stream.followersGained >= 2) {
      return "This stream matched a growth goal pretty well. It looks like you created at least some momentum instead of just maintaining.";
    }
    return "This was labeled as a growth stream, but the conversion into follows looks softer than the goal probably called for.";
  }

  if (stream.streamGoal === "Community") {
    if (chatPerViewer > avgChatPerViewer || stream.chatActivity >= 4) {
      return "This stream seems to have delivered on the community goal. The interaction level suggests people were actually participating, not just sitting there.";
    }
    return "This was meant to be community-focused, but the engagement looks a little quieter than expected.";
  }

  if (stream.streamGoal === "Revenue") {
    if (earningsPerHour > avgEarningsPerHour || stream.earnings > 0) {
      return "This stream appears to have landed its revenue goal better than usual. It was not just active, it was monetizing.";
    }
    return "This was a revenue-focused stream, but the return looks pretty modest for the time you put in.";
  }

  if (stream.streamGoal === "Practice") {
    if (stream.overallRating >= avgOverallRating || stream.overallRating >= 4) {
      return "This looks like a productive practice stream. Even if every outer metric was not huge, it still seems like useful reps.";
    }
    return "This was tagged as practice, which matters, because not every successful stream needs to be a growth stream.";
  }

  if (stream.streamGoal === "Fun") {
    if (stream.moodAfter >= stream.moodBefore || stream.overallRating >= 4) {
      return "This looks like a win for a fun-first stream. The end result suggests it gave you something back instead of draining you.";
    }
    return "This was meant to be a fun stream, but it may not have felt as rewarding by the end as you hoped.";
  }

  if (stream.streamGoal === "Ranked Grind") {
    if (stream.confidenceLevel >= 4 && stream.frustrationLevel <= 3) {
      return "For a ranked grind stream, this looks more stable than chaotic. That is a good sign.";
    }
    return "This ranked-focused stream may have been heavier mentally than ideal. The pressure looks like it showed up.";
  }

  if (stream.streamGoal === "Testing Content") {
    if (stream.peakViewers > baselines.avgPeakViewers || stream.followersGained > 0) {
      return "This content test may have gotten a useful reaction. There are signs people noticed it.";
    }
    return "This looks like a fair test stream, even if the reaction was not explosive. Testing still gives you signal.";
  }

  return "This stream gave you another useful data point on what works for you.";
}

function buildTagInsight(currentStream, comparisonStreams) {
  const tagsToCheck = currentStream.actionTags || [];

  if (!tagsToCheck.length) return null;

  let bestInsight = null;

  tagsToCheck.forEach((tag) => {
    const taggedStreams = getTaggedStreams(comparisonStreams, tag);
    const untaggedStreams = comparisonStreams.filter((stream) => !hasTag(stream, tag));

    if (taggedStreams.length < 2 || untaggedStreams.length < 2) return;

    const taggedChat = average(
      taggedStreams,
      (stream) => safeRate(stream.chatActivity, Math.max(stream.avgViewers, 1))
    );
    const untaggedChat = average(
      untaggedStreams,
      (stream) => safeRate(stream.chatActivity, Math.max(stream.avgViewers, 1))
    );

    const taggedFollowers = average(
      taggedStreams,
      (stream) => safeRate(stream.followersGained, Math.max(stream.streamLength, 1))
    );
    const untaggedFollowers = average(
      untaggedStreams,
      (stream) => safeRate(stream.followersGained, Math.max(stream.streamLength, 1))
    );

    const taggedPeak = average(taggedStreams, (stream) => stream.peakViewers);
    const untaggedPeak = average(untaggedStreams, (stream) => stream.peakViewers);

    const chatDiff = percentDiff(taggedChat, untaggedChat);
    const followerDiff = percentDiff(taggedFollowers, untaggedFollowers);
    const peakDiff = percentDiff(taggedPeak, untaggedPeak);

    const candidates = [];

    if (chatDiff !== null && Math.abs(chatDiff) >= 15) {
      candidates.push({
        score: Math.abs(chatDiff),
        text:
          chatDiff > 0
            ? `Streams tagged "${tag}" tend to bring you stronger engagement than your other streams.`
            : `Streams tagged "${tag}" tend to bring weaker engagement than your other streams.`,
      });
    }

    if (followerDiff !== null && Math.abs(followerDiff) >= 15) {
      candidates.push({
        score: Math.abs(followerDiff),
        text:
          followerDiff > 0
            ? `Streams tagged "${tag}" seem to convert into followers better than your usual streams.`
            : `Streams tagged "${tag}" do not seem to convert into followers as well as your usual streams.`,
      });
    }

    if (peakDiff !== null && Math.abs(peakDiff) >= 15) {
      candidates.push({
        score: Math.abs(peakDiff),
        text:
          peakDiff > 0
            ? `Streams tagged "${tag}" tend to create bigger viewer spikes for you.`
            : `Streams tagged "${tag}" tend to create smaller viewer spikes for you.`,
      });
    }

    const winner = candidates.sort((a, b) => b.score - a.score)[0];

    if (winner && (!bestInsight || winner.score > bestInsight.score)) {
      bestInsight = winner;
    }
  });

  return bestInsight?.text || null;
}

function buildMoodInsight(stream, baselines) {
  const moodLift = stream.moodAfter - stream.moodBefore;

  if (moodLift >= 2 && stream.confidenceLevel >= 4) {
    return "Your mood improved a lot across this stream, which suggests it built momentum instead of draining you.";
  }

  if (moodLift <= -2 && stream.frustrationLevel >= 4) {
    return "This stream seems to have cost you some energy emotionally. The mood drop and frustration both point that direction.";
  }

  if (stream.energyLevel <= 2 && stream.overallRating >= 4) {
    return "You performed better than your energy level would suggest, which is honestly kind of impressive.";
  }

  if (stream.energyLevel >= 4 && stream.overallRating <= 3) {
    return "You came in with decent energy, so the weaker result may have been more about format or flow than mood alone.";
  }

  if (stream.moodAfter > baselines.avgMoodAfter && stream.overallRating >= baselines.avgOverallRating) {
    return "This stream ended on a better note than your usual baseline, both emotionally and overall.";
  }

  return null;
}

export function buildStreamSummary(currentStream, comparisonStreams = []) {
  const recentStreams = comparisonStreams.slice(-5);

  const current = {
    earningsPerHour: safeRate(currentStream.earnings, currentStream.streamLength),
    followersPerHour: safeRate(currentStream.followersGained, currentStream.streamLength),
    chatPerViewer: safeRate(currentStream.chatActivity, Math.max(currentStream.avgViewers, 1)),
    peakVsAvg: currentStream.peakViewers - currentStream.avgViewers,
    winRate: safeRate(
      currentStream.wins,
      Math.max(currentStream.wins + currentStream.losses, 1)
    ),
  };

  const baselines = {
    avgEarningsPerHour: average(
      recentStreams,
      (stream) => safeRate(stream.earnings, stream.streamLength)
    ),
    avgFollowersPerHour: average(
      recentStreams,
      (stream) => safeRate(stream.followersGained, stream.streamLength)
    ),
    avgChatPerViewer: average(
      recentStreams,
      (stream) => safeRate(stream.chatActivity, Math.max(stream.avgViewers, 1))
    ),
    avgPeakViewers: average(recentStreams, (stream) => stream.peakViewers),
    avgAvgViewers: average(recentStreams, (stream) => stream.avgViewers),
    avgOverallRating: average(recentStreams, (stream) => stream.overallRating),
    avgMoodAfter: average(recentStreams, (stream) => stream.moodAfter),
    avgConfidence: average(recentStreams, (stream) => stream.confidenceLevel),
    avgFrustration: average(recentStreams, (stream) => stream.frustrationLevel),
    avgPeakVsAvg: average(
      recentStreams,
      (stream) => stream.peakViewers - stream.avgViewers
    ),
  };

  const comparisons = [
    compareMetric(currentStream.avgViewers, baselines.avgAvgViewers, "average viewership"),
    compareMetric(currentStream.peakViewers, baselines.avgPeakViewers, "peak viewership"),
    compareMetric(current.followersPerHour, baselines.avgFollowersPerHour, "growth"),
    compareMetric(current.earningsPerHour, baselines.avgEarningsPerHour, "earnings efficiency"),
    compareMetric(current.chatPerViewer, baselines.avgChatPerViewer, "chat engagement"),
    compareMetric(currentStream.overallRating, baselines.avgOverallRating, "overall stream quality"),
    compareMetric(currentStream.moodAfter, baselines.avgMoodAfter, "post-stream mood"),
    compareMetric(currentStream.confidenceLevel, baselines.avgConfidence, "confidence"),
    compareMetric(currentStream.frustrationLevel, baselines.avgFrustration, "frustration", false),
    compareMetric(current.peakVsAvg, baselines.avgPeakVsAvg, "viewer spikes"),
  ].filter(Boolean);

  const bestStrength = pickTop(comparisons, "strength");
  const biggestWeakness = pickTop(comparisons, "weakness");

  let strongestPoint =
    "Your strongest point was consistency. Nothing here looked wildly off from your recent norm.";

  if (bestStrength?.label === "average viewership") {
    strongestPoint =
      "Your strongest point was average viewership. You held people better than your recent baseline.";
  } else if (bestStrength?.label === "peak viewership") {
    strongestPoint =
      "Your strongest point was peak viewership. This stream created bigger spikes than usual.";
  } else if (bestStrength?.label === "growth") {
    strongestPoint =
      "Your strongest point was growth. You converted this stream into follows better than your normal pace.";
  } else if (bestStrength?.label === "earnings efficiency") {
    strongestPoint =
      "Your strongest point was earnings efficiency. This stream monetized better per hour than your recent average.";
  } else if (bestStrength?.label === "chat engagement") {
    strongestPoint =
      "Your strongest point was chat engagement. People were more active than usual for the size of the audience.";
  } else if (bestStrength?.label === "overall stream quality") {
    strongestPoint =
      "Your strongest point was overall stream quality. By your own rating, this landed better than your recent norm.";
  } else if (bestStrength?.label === "post-stream mood") {
    strongestPoint =
      "Your strongest point was how you felt by the end. This stream seems to have left you better off than usual.";
  } else if (bestStrength?.label === "confidence") {
    strongestPoint =
      "Your strongest point was confidence. You seemed more settled in yourself than normal this stream.";
  } else if (bestStrength?.label === "frustration") {
    strongestPoint =
      "Your strongest point was emotional stability. You kept frustration lower than your usual baseline.";
  } else if (bestStrength?.label === "viewer spikes") {
    strongestPoint =
      "Your strongest point was viewer spikes. Something about this stream pulled stronger bursts of attention than usual.";
  }

  let weakestPoint =
    "Your weakest point was not especially obvious this time. This stream looked pretty balanced overall.";

  if (biggestWeakness?.label === "average viewership") {
    weakestPoint =
      "Your weakest point was average viewership. People may not have stuck around as well as they do on your better streams.";
  } else if (biggestWeakness?.label === "peak viewership") {
    weakestPoint =
      "Your weakest point was peak viewership. This stream did not create as many standout spikes as your better recent logs.";
  } else if (biggestWeakness?.label === "growth") {
    weakestPoint =
      "Your weakest point was growth. The stream may have held attention, but it did not convert into follows especially well.";
  } else if (biggestWeakness?.label === "earnings efficiency") {
    weakestPoint =
      "Your weakest point was earnings efficiency. For the time you spent live, the payoff was lighter than your recent norm.";
  } else if (biggestWeakness?.label === "chat engagement") {
    weakestPoint =
      "Your weakest point was chat engagement. The audience presence may have been there, but the participation was softer.";
  } else if (biggestWeakness?.label === "overall stream quality") {
    weakestPoint =
      "Your weakest point was overall stream quality. By your own rating, this landed a little flatter than your recent average.";
  } else if (biggestWeakness?.label === "post-stream mood") {
    weakestPoint =
      "Your weakest point was how you felt afterward. Even if some metrics were decent, the stream seems to have drained you more than usual.";
  } else if (biggestWeakness?.label === "confidence") {
    weakestPoint =
      "Your weakest point was confidence. The stream may have felt shakier internally than your usual baseline.";
  } else if (biggestWeakness?.label === "frustration") {
    weakestPoint =
      "Your weakest point was frustration. That seems to have been one of the biggest drag factors this time.";
  } else if (biggestWeakness?.label === "viewer spikes") {
    weakestPoint =
      "Your weakest point was viewer spikes. This one may have lacked a strong hook or moment that pulled people in sharply.";
  }

  const goalTakeaway = buildGoalEvaluation(currentStream, baselines);
  const moodInsight = buildMoodInsight(currentStream, baselines);
  const tagInsight = buildTagInsight(currentStream, comparisonStreams);

  let takeaway = goalTakeaway;

  if (moodInsight && tagInsight) {
    takeaway = `${goalTakeaway} ${moodInsight} ${tagInsight}`;
  } else if (moodInsight) {
    takeaway = `${goalTakeaway} ${moodInsight}`;
  } else if (tagInsight) {
    takeaway = `${goalTakeaway} ${tagInsight}`;
  }

  let nextStreamTip =
    "Next stream, give yourself a stronger opening plan so the energy and interaction build earlier instead of relying on momentum to appear on its own.";

  if (biggestWeakness?.label === "chat engagement") {
    nextStreamTip =
      "Next stream, build in more reasons for people to interact early. Opinion questions, fast reactions, and simple callouts tend to wake chat up faster than waiting for it to happen naturally.";
  } else if (biggestWeakness?.label === "growth") {
    nextStreamTip =
      "Next stream, focus on conversion. A clearer stream hook, a more noticeable moment worth clipping, or stronger promotion beforehand may help turn attention into follows.";
  } else if (biggestWeakness?.label === "average viewership") {
    nextStreamTip =
      "Next stream, tighten the first stretch of the broadcast. The opening usually decides whether people settle in or drift off.";
  } else if (biggestWeakness?.label === "peak viewership") {
    nextStreamTip =
      "Next stream, try giving yourself one obvious spike moment to build around, like a challenge, event, or stronger title promise.";
  } else if (biggestWeakness?.label === "earnings efficiency") {
    nextStreamTip =
      "Next stream, if revenue matters, give people a clearer reason to support in the moment instead of hoping it happens passively.";
  } else if (biggestWeakness?.label === "post-stream mood") {
    nextStreamTip =
      "Next stream, protect your energy more intentionally. A shorter stream, better pacing, or lower-pressure format may help you end on a better note.";
  } else if (biggestWeakness?.label === "frustration") {
    nextStreamTip =
      "Next stream, reduce friction where you can. Anything that lowers tilt or technical stress will probably improve the whole session more than chasing one extra metric.";
  }

  if (
    currentStream.actionTags?.includes("Donation Challenge") &&
    biggestWeakness?.label === "chat engagement"
  ) {
    nextStreamTip =
      "You already tried a donation challenge here, so the next move may be making the challenge itself more visible or more interactive rather than just repeating it the same way.";
  }

  if (
    currentStream.actionTags?.includes("Promotion Before Stream") &&
    biggestWeakness?.label === "average viewership"
  ) {
    nextStreamTip =
      "Promotion may have helped get eyes on the stream, but retention still looks like the bigger issue. The hook after people arrive probably matters more next time.";
  }

  if (
    currentStream.streamGoal === "Practice" &&
    biggestWeakness?.label === "growth"
  ) {
    nextStreamTip =
      "Because this was a practice stream, do not overreact to softer growth. The better question is whether the session helped you improve or feel more prepared.";
  }

  return {
    title: "Stream Summary",
    comparisonCount: recentStreams.length,
    strongestPoint,
    weakestPoint,
    takeaway,
    nextStreamTip,
  };
}