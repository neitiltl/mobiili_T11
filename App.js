import { StyleSheet, Text, TextInput, View, Button, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';

const database = SQLite.openDatabaseSync('shoppingdb');

export default function App() {

  const [product, setProduct] = useState('');
  const [amount, setAmount] = useState('');
  const [purchase, setPurchase] = useState([]);

  const initialize = async () => {
    try {
      await database.execAsync(`CREATE TABLE IF NOT EXISTS shopping (id INTEGER PRIMARY KEY NOT NULL, amount INT, product TEXT);
      `);
      await updateList();
    } catch (error) {
      console.error(`Could not open database`, error)
    }
  }


  const saveItem = async () => {
    try {
      await database.runAsync(
        'INSERT INTO shopping (product, amount) VALUES (?, ?)',
        product,
        Number(amount)
      );
      await updateList();
      setProduct("");
      setAmount("");
    } catch (error) {
      console.error('Could not add item', error);
    }
  };

  const updateList = async () => {
    try {
      const list = await database.getAllAsync('SELECT * from shopping');
      setPurchase(list);
    } catch (error) {
      console.error('Could not get items', error)
    }
  }

  const deleteItem = async (id) => {
    try {
      await database.runAsync('DELETE FROM shopping WHERE ID=?', id)
      await updateList();
    } catch (error) {
      console.error('Could not delete item', error)
    }
  }

  useEffect(() => { initialize() }, []);

  return (
    <SafeAreaView style={styles.container}>

      <TextInput
        placeholder='Product'
        onChangeText={product => setProduct(product)}
        value={product} />
      <TextInput
        placeholder='Amount'
        keyboardType='numeric'
        onChangeText={amount => setAmount(amount)}
        value={amount} />

      <Button onPress={saveItem} title="Save" />

      <FlatList
        data={purchase}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) =>
          <View style={styles.itemRow}>
            <Text style={styles.product}>{item.product}</Text>
            <Text style={styles.amount}>{item.amount} </Text>
            <Text style={styles.del} onPress={() => deleteItem(item.id)}>Del</Text>
          </View>
        }

      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    width: '80%', // tai 100% listan leveyden mukaan
  },
  product: {
    flex: 2, // enemmän tilaa
  },
  amount: {
    flex: 1,
    textAlign: 'right', // tasaa numerot oikeaan reunaan
  },
  del: {
    flex: 1,
    color: '#ff0000',
    textAlign: 'right',
  },
});
