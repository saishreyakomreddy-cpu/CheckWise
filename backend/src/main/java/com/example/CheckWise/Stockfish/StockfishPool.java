package com.example.CheckWise.Stockfish;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

@Component
public class StockfishPool {
    private final ConcurrentHashMap<Stockfish, Boolean> engines;
    private final Semaphore semaphore;
    private final int poolSize;

    @Value("${stockfish.path}")
    private String stockfishPath;


    public StockfishPool() {
        this.poolSize = Runtime.getRuntime().availableProcessors(); // Or configure as needed
        this.engines = new ConcurrentHashMap<>();
        this.semaphore = new Semaphore(poolSize);
    }

    public Stockfish acquire() throws InterruptedException {
        if (semaphore.tryAcquire(30, TimeUnit.SECONDS)) {
            synchronized (engines) {
                // Try to find an available engine
                for (var entry : engines.entrySet()) {
                    if (entry.getValue()) { // if engine is available
                        engines.put(entry.getKey(), false); // mark as in use
                        return entry.getKey();
                    }
                }

                // If no available engine and pool not full, create new one
                if (engines.size() < poolSize) {
                    Stockfish engine = new Stockfish(stockfishPath);
                    engines.put(engine, false); // mark as in use
                    return engine;
                }
            }
        }
        throw new RuntimeException("No Stockfish engine available after timeout");
    }

    public void release(Stockfish engine) {
        engines.put(engine, true); // mark as available
        semaphore.release();
    }
}
