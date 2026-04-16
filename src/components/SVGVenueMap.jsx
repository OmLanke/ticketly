import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Svg, Rect, Text as SvgText } from 'react-native-svg';
import { useCart } from '../context/CartContext';

const SEAT_SIZE = 34;
const SEAT_GAP = 4;
const SEAT_STEP = SEAT_SIZE + SEAT_GAP;

function SeatRect({ seat, tier, tierColor, onPress }) {
  const { selectedSeats } = useCart();
  const isSelected = selectedSeats.some((s) => s.id === seat.id);
  const isBooked = seat.status === 'booked';

  const fill = isBooked ? '#555' : isSelected ? '#00E676' : tierColor;
  const textFill = isSelected ? '#000' : isBooked ? '#888' : '#000';

  return (
    <Rect
      x={0}
      y={0}
      width={SEAT_SIZE}
      height={SEAT_SIZE}
      rx={6}
      fill={fill}
      onPress={isBooked ? undefined : onPress}
    />
  );
}

export default function SVGVenueMap({ venue, newlyUnavailable = [] }) {
  const { selectedSeats, addSeat, removeSeat, priceTiers } = useCart();
  const newlyUnavailableSet = new Set(newlyUnavailable);

  const handleSeatPress = (seat, tier, tierColor) => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);
    if (isSelected) {
      removeSeat(seat.id);
    } else {
      addSeat({ id: seat.id, tier, tierColor });
    }
  };

  if (!venue) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <ScrollView>
        {venue.layout.sections.map((section) => (
          <View key={section.id} style={styles.section}>
            <Text style={[styles.sectionLabel, { color: section.color }]}>
              {section.label} Section
            </Text>
            {section.rows.map((row) => {
              const rowWidth = row.seats.length * SEAT_STEP;
              return (
                <View key={row.row} style={styles.rowContainer}>
                  <Text style={styles.rowLabel}>{row.row}</Text>
                  <Svg
                    width={rowWidth}
                    height={SEAT_SIZE}
                  >
                    {row.seats.map((seat, idx) => {
                      const isSelected = selectedSeats.some((s) => s.id === seat.id);
                      const isBooked = seat.status === 'booked';
                      const isNewlyUnavailable = newlyUnavailableSet.has(seat.id);

                      // Colour priority: selected > newly-unavailable > booked > tier
                      const fill = isSelected
                        ? '#00E676'
                        : isNewlyUnavailable
                        ? '#F97316'   // orange — just became unavailable
                        : isBooked
                        ? '#555'
                        : section.color;

                      const textFill =
                        isSelected ? '#000'
                        : isBooked || isNewlyUnavailable ? '#777'
                        : '#000';

                      return (
                        <React.Fragment key={seat.id}>
                          <Rect
                            x={idx * SEAT_STEP}
                            y={0}
                            width={SEAT_SIZE}
                            height={SEAT_SIZE}
                            rx={6}
                            fill={fill}
                            onPress={
                              isBooked || isNewlyUnavailable
                                ? undefined
                                : () =>
                                    handleSeatPress(
                                      seat,
                                      section.tier,
                                      section.color
                                    )
                            }
                          />
                          <SvgText
                            x={idx * SEAT_STEP + SEAT_SIZE / 2}
                            y={SEAT_SIZE / 2 + 4}
                            textAnchor="middle"
                            fontSize={9}
                            fontWeight="bold"
                            fill={textFill}
                          >
                            {seat.id}
                          </SvgText>
                        </React.Fragment>
                      );
                    })}
                  </Svg>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  rowLabel: {
    color: '#94A3B8',
    width: 20,
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
});
