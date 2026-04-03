import { Document, Types } from 'mongoose';
export type GameScoreDocument = GameScore & Document;
export declare enum GameType {
    SUDOKU = "sudoku",
    SNAKE = "snake",
    PACMAN = "pacman",
    GAME2048 = "2048",
    MINESWEEPER = "minesweeper"
}
export declare class GameScore {
    userId: Types.ObjectId;
    gameName: GameType;
    score: number;
}
export declare const GameScoreSchema: import("mongoose").Schema<GameScore, import("mongoose").Model<GameScore, any, any, any, (Document<unknown, any, GameScore, any, import("mongoose").DefaultSchemaOptions> & GameScore & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, GameScore, any, import("mongoose").DefaultSchemaOptions> & GameScore & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, GameScore>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, GameScore, Document<unknown, {}, GameScore, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<GameScore & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, GameScore, Document<unknown, {}, GameScore, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<GameScore & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    gameName?: import("mongoose").SchemaDefinitionProperty<GameType, GameScore, Document<unknown, {}, GameScore, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<GameScore & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    score?: import("mongoose").SchemaDefinitionProperty<number, GameScore, Document<unknown, {}, GameScore, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<GameScore & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, GameScore>;
