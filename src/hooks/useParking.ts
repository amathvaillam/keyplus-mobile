import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { parkingRepository } from '../repositories/ParkingRepository';
import { socketService } from '../services/socket.service';

/**
 * Hook pour gérer le parking
 */
export const useParking = () => {
  const queryClient = useQueryClient();

  // Query pour récupérer mes places
  const {
    data: mySpots,
    isLoading: isLoadingSpots,
    error: spotsError,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ['parking', 'my-spots'],
    queryFn: async () => {
      console.log('📡 useParking: Fetching my spots from API...');
      const spots = await parkingRepository.getMySpots();
      console.log('📡 useParking: Received spots:', spots.length);

      // Log TEST-SHARED-1 from API
      const testShared = spots.find((s: any) => s.spot?.spotNumber === 'TEST-SHARED-1');
      if (testShared) {
        console.log(`   🎯 TEST-SHARED-1 from API - isOccupied: ${testShared.spot?.isOccupied}`);
      }

      return spots;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Log when data updates
  useEffect(() => {
    if (mySpots) {
      console.log(`📊 useParking: mySpots data updated at ${new Date(dataUpdatedAt).toLocaleTimeString()}`);
    }
  }, [dataUpdatedAt, mySpots]);

  // Query pour récupérer ma session active
  const {
    data: activeSession,
    isLoading: isLoadingSession,
    error: sessionError,
  } = useQuery({
    queryKey: ['parking', 'active-session'],
    queryFn: () => parkingRepository.getMyActiveSession(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Query pour récupérer l'historique
  const {
    data: history,
    isLoading: isLoadingHistory,
    error: historyError,
  } = useQuery({
    queryKey: ['parking', 'history'],
    queryFn: () => parkingRepository.getHistory(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Query pour récupérer le plan du parking
  const {
    data: parkingMap,
    isLoading: isLoadingMap,
    error: mapError,
  } = useQuery({
    queryKey: ['parking', 'map'],
    queryFn: () => parkingRepository.getParkingMap(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Query pour récupérer les statistiques
  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ['parking', 'stats'],
    queryFn: () => parkingRepository.getStats(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Mutation pour démarrer une session
  const startSessionMutation = useMutation({
    mutationFn: (data: { parkingSpotId: string; vehicleId: string }) =>
      parkingRepository.startSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parking', 'active-session'] });
      queryClient.invalidateQueries({ queryKey: ['parking', 'my-spots'] });
      queryClient.invalidateQueries({ queryKey: ['parking', 'stats'] });
    },
  });

  // Mutation pour terminer une session
  const endSessionMutation = useMutation({
    mutationFn: (sessionId: string) => parkingRepository.endSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parking', 'active-session'] });
      queryClient.invalidateQueries({ queryKey: ['parking', 'my-spots'] });
      queryClient.invalidateQueries({ queryKey: ['parking', 'history'] });
      queryClient.invalidateQueries({ queryKey: ['parking', 'stats'] });
    },
  });

  // WebSocket real-time updates
  useEffect(() => {
    console.log('🚀 useParking: Setting up WebSocket connection...');

    // Connect to WebSocket
    socketService.connect();

    // Listen for parking status updates
    const handleParkingUpdate = (data: any) => {
      console.log('🔄 useParking: Real-time parking update received:', data);
      console.log('   Invalidating parking queries and forcing refetch...');

      // Invalidate and FORCE refetch (even if not stale)
      queryClient.invalidateQueries({
        queryKey: ['parking', 'my-spots'],
        refetchType: 'active' // Force refetch for active queries
      });
      queryClient.invalidateQueries({
        queryKey: ['parking', 'active-session'],
        refetchType: 'active'
      });
      queryClient.invalidateQueries({
        queryKey: ['parking', 'stats'],
        refetchType: 'active'
      });
      queryClient.invalidateQueries({
        queryKey: ['parking', 'map'],
        refetchType: 'active'
      });
      queryClient.invalidateQueries({
        queryKey: ['parking', 'spots'],
        refetchType: 'active'
      });

      console.log('   ✅ Queries invalidated and refetch triggered');
    };

    // Subscribe to parking events
    console.log('📡 useParking: Subscribing to parking:status-update event...');
    socketService.on('parking:status-update', handleParkingUpdate);
    console.log('✅ useParking: Subscription complete');

    // Cleanup on unmount
    return () => {
      console.log('🧹 useParking: Cleaning up WebSocket subscription...');
      socketService.off('parking:status-update', handleParkingUpdate);
    };
  }, [queryClient]);

  return {
    // Mes places
    mySpots: mySpots || [],
    isLoadingSpots,
    spotsError,
    dataUpdatedAt,

    // Session active
    activeSession,
    hasActiveSession: !!activeSession,
    isLoadingSession,
    sessionError,

    // Historique
    history: history || [],
    isLoadingHistory,
    historyError,

    // Plan du parking
    parkingMap: parkingMap || [],
    isLoadingMap,
    mapError,

    // Statistiques
    stats,
    isLoadingStats,
    statsError,

    // Mutations
    startSession: startSessionMutation.mutate,
    startSessionAsync: startSessionMutation.mutateAsync,
    isStartingSession: startSessionMutation.isPending,
    startSessionError: startSessionMutation.error,

    endSession: endSessionMutation.mutate,
    endSessionAsync: endSessionMutation.mutateAsync,
    isEndingSession: endSessionMutation.isPending,
    endSessionError: endSessionMutation.error,
  };
};

/**
 * Hook pour récupérer une place spécifique avec mises à jour temps réel
 */
export const useParkingSpot = (id: string) => {
  const queryClient = useQueryClient();

  const {
    data: spot,
    isLoading,
    error,
    dataUpdatedAt,
    isFetching,
  } = useQuery({
    queryKey: ['parking', 'spots', id],
    queryFn: async () => {
      console.log(`📡 useParkingSpot: Fetching spot ${id} from API...`);
      try {
        const spotData = await parkingRepository.getSpotById(id);
        console.log(`📡 useParkingSpot: Received spot data:`, spotData);
        console.log(`   Status: ${spotData.status}, isOccupied: ${spotData.isOccupied}`);
        return spotData;
      } catch (err) {
        console.error(`❌ useParkingSpot: Error fetching spot ${id}:`, err);
        throw err;
      }
    },
    enabled: !!id,
    staleTime: 0, // Always refetch
  });

  // Log query state
  useEffect(() => {
    console.log(`🔍 useParkingSpot query state for ${id}:`);
    console.log(`   - spot:`, spot ? `${spot.spotNumber} (${spot.status})` : 'null');
    console.log(`   - isLoading: ${isLoading}`);
    console.log(`   - isFetching: ${isFetching}`);
    console.log(`   - error:`, error);
    console.log(`   - dataUpdatedAt: ${dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : 'N/A'}`);
  }, [spot, isLoading, isFetching, error, dataUpdatedAt, id]);

  // WebSocket real-time updates for this specific spot
  useEffect(() => {
    if (!id) return;

    console.log(`🚀 useParkingSpot: Setting up WebSocket for spot ${id}...`);

    // Connect to WebSocket
    socketService.connect();

    // Listen for parking status updates
    const handleParkingUpdate = (data: any) => {
      // Only invalidate if this is the spot we're watching
      if (data.spotId === id) {
        console.log(`🔄 useParkingSpot: Real-time update for spot ${id}:`, data);
        console.log(`   New status: ${data.newStatus}`);
        console.log(`   Invalidating query for this spot...`);

        // Invalidate and FORCE refetch this specific spot
        queryClient.invalidateQueries({
          queryKey: ['parking', 'spots', id],
          refetchType: 'active'
        });

        console.log(`   ✅ Query invalidated and refetch triggered for spot ${id}`);
      }
    };

    // Subscribe to parking events
    socketService.on('parking:status-update', handleParkingUpdate);
    console.log(`✅ useParkingSpot: Subscribed to WebSocket for spot ${id}`);

    // Cleanup on unmount
    return () => {
      console.log(`🧹 useParkingSpot: Cleaning up WebSocket for spot ${id}...`);
      socketService.off('parking:status-update', handleParkingUpdate);
    };
  }, [id, queryClient]);

  // Log when spot data updates
  useEffect(() => {
    if (spot) {
      console.log(`📊 useParkingSpot: Spot ${id} data updated at ${new Date(dataUpdatedAt).toLocaleTimeString()}`);
      console.log(`   Status: ${spot.status}, isOccupied: ${spot.isOccupied}`);
    }
  }, [dataUpdatedAt, spot, id]);

  return {
    spot,
    isLoading,
    error,
    dataUpdatedAt,
  };
};
